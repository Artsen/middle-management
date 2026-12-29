'use strict'
const {test, afterEach} = require('node:test')
const assert = require('node:assert/strict')
const {getEventListeners} = require('node:events')

// Each test controls the mount clock. No network, real-time sleeps or DOM needed.
const frames = new Map(), actors = []
let now = 0, ticket = 0, reduced = false
global.requestAnimationFrame = fn => { frames.set(++ticket, fn); return ticket }
global.cancelAnimationFrame = id => frames.delete(id)
global.matchMedia = () => ({matches: reduced})
const M = require('../index.cjs')

function advance(ms = 0, sample) {
  do {
    const dt = Math.min(ms, 100) // match the renderer's maximum tick
    now += dt
    ms -= dt
    for (const [id, fn] of [...frames]) if (frames.delete(id)) fn(now)
    sample?.()
  } while (ms > 0)
}
function mount(kind = 'robot') {
  const svg = {setAttribute() {}, remove() { this.removed = true }}
  const actor = M.mount({firstElementChild: svg}, kind)
  actors.push(actor)
  advance()
  return {actor, svg}
}
afterEach(() => {
  for (const actor of actors.splice(0)) actor.destroy()
  reduced = false
  assert.equal(frames.size, 0, 'no pending frames after teardown')
})

test('steps use animation time, carry extra time into the next step and hold the last action', async () => {
  const {actor, svg} = mount()
  const seen = []
  const run = actor.sequence([{action:'Reading',ms:350}, {action:'Typing',ms:250}], {
    loops: 2,
    onStep: ({action,index,iteration}) => seen.push([action,index,iteration])
  })
  assert.deepEqual(seen, [['Reading',0,1]])
  advance(200)
  const before = svg.innerHTML
  actor.pause()
  actor.speed(2)
  advance(5000)
  assert.equal(actor.state, 'Reading')
  assert.ok(before === svg.innerHTML, 'pausing freezes the current drawing')
  actor.pause(false)
  advance()
  advance(100) // 400 ms of animation, 50 ms into Typing
  assert.equal(actor.state, 'Typing')
  advance(100)
  assert.equal(actor.state, 'Reading')
  advance(299)
  assert.ok(run.active)
  advance(1)
  assert.equal(run.active, false)
  assert.equal(await run.finished, 'completed')
  assert.deepEqual(seen, [['Reading',0,1], ['Typing',1,1], ['Reading',0,2], ['Typing',1,2]])
  run.cancel()
  assert.equal(actor.state, 'Typing')
})

test('every character can sequence all 26 additions on its own clock', async () => {
  const additions = Object.keys(M.actions).slice(24)
  assert.equal(additions.length, 26)
  for (const kind of M.characters) {
    const {actor, svg} = mount(kind)
    const steps = additions.map(action => ({action, ms: 1250}))
    const seen = []
    const run = actor.sequence(steps, {onStep: event => seen.push(event.action)})
    for (const [index, action] of additions.entries()) {
      advance(1100)
      assert.equal(actor.state, action)
      const t = (index * 1250 + 1100) / 1000
      const expected = M.frameSVG(kind, action, t, .1).split('role="img">')[1].slice(0, -6)
      assert(svg.innerHTML === expected, kind+' sequence frame '+action)
      advance(150)
    }
    assert.deepEqual(seen, additions)
    assert.equal(await run.finished, 'completed')
    actor.destroy()
  }
})

test('manual changes and replacements interrupt from the current frame, even on the same target', async () => {
  const {actor, svg} = mount('octo')
  const run = actor.sequence(['Reading', 'Typing'], {loops: Infinity})
  advance(1999)
  assert.equal(actor.state, 'Reading')
  advance(1)
  assert.equal(actor.state, 'Typing')
  advance(320)
  const before = svg.innerHTML
  const next = actor.sequence(['Worried', 'Relieved'])
  assert.ok(before === svg.innerHTML, 'no frame jump during redirection')
  assert.equal(await run.finished, 'interrupted')
  run.cancel()
  assert.equal(actor.state, 'Worried')
  actor.set('Worried')
  assert.equal(await next.finished, 'interrupted')
  advance(2200)
  assert.equal(actor.state, 'Worried')
  const pending = actor.sequence(['Sleeping', 'Waking'])
  const task = actor.task('search')
  assert.equal(await pending.finished, 'interrupted')
  const play = actor.sequence(['Waiting'])
  assert.equal(task.status.phase, 'interrupted')
  assert.ok(task.signal.aborted)
  play.cancel()
  assert.equal(await play.finished, 'cancelled')
  assert.equal(actor.state, 'Idle')
})

test('validation rejects bad input without replacing good work', () => {
  const {actor} = mount()
  const task = actor.task('search')
  for (const steps of [[], ['Idle','Missing'], ...[0, -1, NaN, Infinity].map(ms => [{action:'Idle',ms}])])
    assert.throws(() => actor.sequence(steps))
  for (const loops of [0, -1, 1.5, NaN, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => actor.sequence(['Idle'], {loops}))
  for (const key of ['missing', 'constructor', '__proto__']) assert.throws(() => actor.task(key))
  for (const value of [NaN, Infinity, -1, 101]) assert.throws(() => task.progress(value))
  assert.ok(task.active)
  assert.equal(actor.state, 'Searching')
})

test('aborting a loop cancels once and releases its listeners', async () => {
  const {actor} = mount('ghost')
  const controller = new AbortController()
  const steps = []
  const play = actor.sequence([{action:'Talking',ms:100}, {action:'Listening',ms:100}], {
    loops:Infinity, signal:controller.signal, onStep:step => steps.push(step.action)
  })
  advance(400)
  controller.abort()
  advance(500)
  assert.deepEqual(steps, ['Talking','Listening','Talking','Listening','Talking'])
  assert.equal(await play.finished, 'cancelled')
  assert.equal(actor.state, 'Idle')
  const never = actor.sequence(['Error'], {signal:controller.signal})
  assert.equal(await never.finished, 'cancelled')
  assert.equal(actor.state, 'Idle')
  assert.equal(getEventListeners(controller.signal, 'abort').length, 0)
})

test('an onStep callback can stop playback during a tick without leaving a second clock', async () => {
  const {actor, svg} = mount('boss')
  const play = actor.sequence([{action:'Waiting',ms:120}, 'Watch'], {
    loops: Infinity, onStep: ({index}) => { if (index === 1) actor.destroy() }
  })
  advance(200)
  assert.equal(await play.finished, 'destroyed')
  assert.ok(svg.removed)
  assert.equal(frames.size, 0)
})

test('the newest command wins when an interruption handler starts more work', async () => {
  const {actor} = mount()
  actor.task('search', {
    onChange: ({phase}) => { if (phase === 'interrupted') actor.set('Typing') }
  })
  actor.set('Waiting')
  assert.equal(actor.state, 'Typing')
  const task = actor.task('save')
  task.signal.addEventListener('abort', () => actor.task('download'))
  const run = actor.sequence(['Orders'])
  assert.equal(await run.finished, 'interrupted')
  assert.equal(actor.state, M.presets.download.steps[0].action)
  assert.equal(frames.size, 1)
})

test('all 14 presets accept real progress on every actor and never infer completion', () => {
  const keys = ['search','ai','upload','download','install','connect','auth','payment','save',
    'image','empty','offline','404','500']
  assert.deepEqual(Object.keys(M.presets).sort(), keys.sort())
  for (const kind of M.characters) {
    const {actor} = mount(kind)
    for (const key of keys) {
      const preset = M.presets[key]
      const task = actor.task(key)
      assert.equal(task.status.preset, key)
      assert.equal(task.status.label, preset.label)
      assert.equal(task.status.progress, null)
      assert.equal(actor.state, preset.steps[0].action)
      assert.equal(preset.progress[0].at, 0)
      for (const {at,action} of preset.progress) {
        task.progress(at)
        assert.equal(task.status.progress, at)
        assert.equal(actor.state, action)
      }
      task.stall()
      assert.equal(task.status.phase, 'stalled')
      assert.equal(actor.state, preset.stalled)
      task.progress(100, 'Waiting for confirmation')
      assert.equal(task.status.label, 'Waiting for confirmation')
      assert.equal(task.status.phase, 'running')
      assert.ok(task.active)
      task.progress(null)
      assert.equal(task.status.progress, null)
      assert.equal(actor.state, preset.steps[0].action)
      task.succeed()
      assert.equal(task.status.phase, 'succeeded')
      assert.equal(task.status.label, preset.done)
      assert.equal(actor.state, preset.success[0])
    }
    actor.destroy()
  }
})

test('only a search result can break the wait and play Relieved, Approved, Idle', () => {
  const {actor, svg} = mount('alien')
  const actions = ['Searching','Thinking','Worried','Panicking']
  for (let at = 0; at < actions.length; at++) {
    const changes = []
    const job = actor.task('search', {onChange: status => changes.push(status)})
    advance(300)
    assert.equal(changes.length, 1, 'no per-frame status announcements')
    for (const step of M.presets.search.steps.slice(0,at)) advance(step.ms)
    if (at === actions.length - 1) advance(10000)
    assert.deepEqual(changes.map(status => status.action), actions.slice(0,at+1))
    assert.ok(changes.every(Object.isFrozen))
    assert.ok(job.active)
    assert.equal(job.status.progress, null)
    const before = svg.innerHTML
    job.succeed('Found')
    assert.ok(before === svg.innerHTML, 'the result redirects from the current drawing')
    const path = [actor.state]
    advance(9000, () => { if (actor.state !== path.at(-1)) path.push(actor.state) })
    assert.deepEqual(path, ['Relieved','Approved','Idle'])
    assert.equal(job.status.phase, 'succeeded')
    assert.equal(job.status.label, 'Found')
    assert.equal(job.active, false)
  }
})

test('an indeterminate update changes the label without restarting the wait', () => {
  const {actor} = mount()
  const task = actor.task('search')
  const [first,second] = M.presets.search.steps
  advance(first.ms - 100)
  task.progress(null, 'Searching attachments')
  advance(100)
  assert.equal(task.status.action, second.action)
  assert.equal(task.status.label, 'Searching attachments')
  assert.equal(task.status.progress, null)
})

test('retry isolates stale promises, progress, abort listeners and terminal gestures', async () => {
  const {actor} = mount('skeleton')
  const old = actor.task('upload', {label:'Sending'})
  const pending = Promise.withResolvers()
  old.track(pending.promise)
  const current = old.retry()
  assert.ok(old.signal.aborted)
  assert.equal(current.status.label, 'Sending')
  assert.throws(() => old.retry())
  current.progress(37, '37 of 100')
  current.stall('Waiting for network')
  pending.resolve()
  await Promise.resolve()
  old.progress(99)
  old.succeed()
  old.fail()
  old.cancel()
  advance(6000)
  assert.equal(current.status.phase, 'stalled')
  assert.equal(current.status.progress, 37)
  assert.equal(current.status.label, 'Waiting for network')
  current.progress(100)
  advance(6000)
  assert.equal(current.status.phase, 'running')
  current.track(Promise.reject(new Error('disk full')))
  await Promise.resolve()
  assert.equal(current.status.phase, 'failed')
  assert.equal(actor.state, M.presets.upload.failure[0])
  current.succeed()
  const retry = current.retry()
  advance(1000)
  retry.track(Promise.resolve('uploaded'))
  await Promise.resolve()
  assert.equal(retry.status.phase, 'succeeded')
  const final = retry.retry()
  final.cancel()
  assert.equal(final.status.phase, 'cancelled')
  assert.ok(final.signal.aborted)
  const resumed = final.retry()
  advance(6000)
  assert.ok(resumed.active, 'old final gestures cannot reset a newer run')
  actor.destroy()
  assert.equal(resumed.status.phase, 'destroyed')
  assert.ok(resumed.signal.aborted)
})

test('external abort stops its own task and never cancels a replacement', () => {
  const {actor} = mount()
  const ac = new AbortController()
  const task = actor.task('ai', {signal:ac.signal})
  ac.abort()
  assert.equal(task.status.phase, 'cancelled')
  assert.equal(actor.state, 'Idle')
  const next = new AbortController()
  actor.task('save', {signal:next.signal})
  const other = actor.task('download')
  assert.equal(getEventListeners(next.signal, 'abort').length, 0)
  next.abort()
  assert.ok(other.active)
})

test('an aborted promise cancels only the associated task', async () => {
  const a = mount('ghost').actor, b = mount('boss').actor
  const task = a.task('search')
  const other = b.task('search')
  task.track(Promise.reject(new DOMException('Request aborted', 'AbortError')))
  await Promise.resolve()
  assert.equal(task.status.phase, 'cancelled')
  assert.equal(a.state, 'Idle')
  advance(M.presets.search.steps[0].ms)
  assert.ok(other.active)
  assert.equal(b.state, 'Thinking')
})

test('reduced motion holds a static step and still reflects real events', async () => {
  reduced = true
  const {actor, svg} = mount('robot')
  const play = actor.sequence(['Reading','Listening'])
  const still = svg.innerHTML
  advance(5000)
  assert.equal(actor.state, 'Reading')
  assert.ok(svg.innerHTML === still)
  assert.equal(frames.size, 0)
  const task = actor.task('search')
  assert.equal(await play.finished, 'interrupted')
  advance(8000)
  assert.equal(actor.state, 'Searching')
  task.fail()
  assert.equal(actor.state, 'Error')
  task.retry().succeed()
  assert.equal(actor.state, 'Approved')
  assert.equal(frames.size, 0)
  const next = actor.sequence(['Typing','Writing'])
  actor.pause(false)
  advance()
  advance(2000)
  assert.equal(actor.state, 'Writing')
  advance(2000)
  assert.equal(await next.finished, 'completed')
})
