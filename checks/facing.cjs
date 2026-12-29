'use strict'
const assert = require('node:assert/strict')
const M = require('../index.cjs')
const mirror = body => '<g transform="translate(352 0) scale(-1 1)">' + body + '</g>'
const art = svg => svg.slice(svg.indexOf('>') + 1, -6)

assert(Object.isFrozen(M.defaultFacing))
assert.deepEqual(M.defaultFacing, {
  boss: 'right', robot: 'left', octo: 'left', ghost: 'right', skeleton: 'right', alien: 'left'
})
let poses = 0, routes = 0
function check(render, kind, ...args) {
  const original = render(kind, ...args)
  const native = M.defaultFacing[kind]
  const flipped = native === 'left' ? 'right' : 'left'
  assert(render(kind, ...args, {facing: native}) === original, 'Original direction changed')
  const expected = original.slice(0, original.indexOf('>') + 1) + mirror(art(original)) + '</svg>'
  assert(render(kind, ...args, {facing: flipped}) === expected, [kind, ...args].join(' '))
}
for (const kind of M.characters) for (const from of M.states[kind]) {
  check(M.frameSVG, kind, from, 4.5, 3.5)
  poses++
  for (const to of M.states[kind]) if (from !== to) {
    check(M.transitionSVG, kind, from, to, 0.37, undefined)
    routes++
  }
}
const invalid = {facing: 'up'}
assert.throws(() => M.frameSVG('boss', 'Idle', 0, 0, invalid), RangeError)
assert.throws(() => M.transitionSVG('boss', 'Idle', 'Orders', 0.6, 0, invalid), RangeError)
assert.throws(() => M.mount({}, 'boss', 'Idle', invalid), RangeError)

// Keep a second Robot on the same clock as a reference through turns and pauses.
const jobs = new Map()
let id = 0, frame = 0
global.requestAnimationFrame = fn => { jobs.set(++id, fn); return id }
global.cancelAnimationFrame = key => jobs.delete(key)
function tick(count) {
  while (count--) {
    frame++
    for (const [key, cb] of [...jobs]) if (jobs.delete(key)) cb(frame * 1000 / 60)
  }
}
const host = () => ({firstElementChild: {setAttribute() {}, remove() {}}})
const a = host(), b = host()
const ref = M.mount(a, 'robot')
const bot = M.mount(b, 'robot', 'Idle', {facing: 'right'})
function compare(facing) {
  const body = a.firstElementChild.innerHTML
  assert.equal(bot.facing, facing)
  assert.equal(bot.state, ref.state)
  assert(b.firstElementChild.innerHTML === (facing === 'right' ? mirror(body) : body))
}
compare('right')
tick(1)
ref.set('Typing')
bot.set('Typing')
tick(23)
bot.face('left')
compare('left')
tick(7)
compare('left')
bot.face('right')
tick(240)
assert(a.firstElementChild.innerHTML.includes('sweat'))
compare('right')
ref.set('Orders')
bot.set('Orders')
tick(3)
ref.pause()
bot.pause()
const last = id
bot.face('left')
assert.throws(() => bot.face('up'), RangeError)
tick(10)
assert.equal(id, last)
compare('left')
ref.pause(false)
bot.pause(false)
tick(17)
compare('left')
ref.destroy()
bot.destroy()
assert.equal(jobs.size, 0)
console.log('Facing passed for', poses, 'loops and', routes, 'routes, including live turns and paused playback.')
