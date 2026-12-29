// Compare every single-rig distribution against the canonical renderer.
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { gzipSync } = require('node:zlib')
const full = require('../index.cjs')
const pkg = require('../package.json')
const size = file => gzipSync(fs.readFileSync(require.resolve(file))).byteLength
const fullBytes = size('../middle.js')
const markers = {
  boss:'const bossSix=', robot:'const robotSix=', octo:'const octoTyping=',
  ghost:'const ghostRig=', skeleton:'const skeletonRig=', alien:'const alienRig='
}

let ticket = 0, now = 0, samples = 0
const pending = new Map()
global.requestAnimationFrame = fn => { pending.set(++ticket, fn); return ticket }
global.cancelAnimationFrame = id => pending.delete(id)
function advance(ms) {
  now += ms
  for (const [id, fn] of [...pending]) if (pending.delete(id)) fn(now)
}

async function playback(api, kind) {
  const svg = {setAttribute() {}, remove() { this.removed = true }}
  const actor = api.mount({firstElementChild: svg}, kind)
  advance(0)
  const run = actor.sequence([{action:'Scanning',ms:1200}, 'Sorting'])
  for (let i=0; i<11; i++) advance(100)
  assert.equal(actor.state, 'Scanning')
  assert(svg.innerHTML === full.frameSVG(kind,'Scanning',1.1,.1).split('role="img">')[1].slice(0,-6))
  actor.pause()
  advance(2000)
  assert.equal(actor.state, 'Scanning')
  actor.pause(false)
  advance(0)
  advance(100)
  assert.equal(actor.state, 'Sorting')
  const task = actor.task('search')
  assert.equal(await run.finished, 'interrupted')
  task.progress(40)
  assert.equal(task.status.progress, 40)
  task.succeed()
  assert.equal(actor.state, 'Relieved')
  actor.destroy()
  assert(svg.removed)
  assert.equal(pending.size, 0)
}

function verify(api, kind) {
  assert.deepEqual(Array.from(api.characters), [kind])
  for (const table of ['states','defaultFacing','pairs']) {
    assert.deepEqual(Object.keys(api[table]), [kind])
    assert.deepEqual(structuredClone(api[table][kind]), full[table][kind])
  }
  assert.deepEqual(structuredClone(api.actions), full.actions)
  assert.deepEqual(structuredClone(api.presets), full.presets)
  const missing = full.characters.find(n => n !== kind)
  assert.throws(() => api.frameSVG(missing, 'Idle'), /Unknown state/)
  for (const name of full.states[kind]) {
    const cues = full.cues(kind,name)
    assert.deepEqual(structuredClone(api.cues(kind,name)), cues)
    const options = {facing:'right',stroke:'#234',fill:'#ffeedd',label:'Preview'}
    for (const t of [0,.37,1.63,3.51,5.29,7.97]) {
      const args = [kind,name,t,t,t===.37?options:undefined]
      assert(api.frameSVG(...args) === full.frameSVG(...args), kind+' '+name+' loop '+t)
      samples++
    }
    if (name === 'Idle') continue
    const starts = ['Rejected','Error'].includes(name) ? ['Idle','Approved'] : ['Idle']
    for (const start of starts) {
      for (const [a,b] of [[start,name],[name,start]]) {
        for (const f of [1,...Object.values(cues),27,51,59]) {
          const args = [kind,a,b,f/60,1+f/60,{facing:'left',theme:'dark'}]
          assert(api.transitionSVG(...args) === full.transitionSVG(...args), kind+' '+a+' → '+b+' frame '+f)
          samples++
        }
      }
    }
  }
}

async function main() {
  const original = globalThis.MiddleManagement
  console.log('Full cast gzip bytes',fullBytes)
  for (const kind of full.characters) {
    const entry = pkg.name+'/'+kind
    const cjs = require(entry)
    const esm = await import(entry)
    assert.equal(globalThis.MiddleManagement, original, entry+' wrote to the global')
    for (const [name,value] of Object.entries(esm.default)) assert.equal(esm[name],value)
    const classic = {}
    const js = fs.readFileSync(require.resolve(pkg.name+'/characters/'+kind+'.js'), 'utf8')
    vm.runInNewContext(js, classic)
    for (const api of [cjs,esm.default,classic.MiddleManagement]) verify(api,kind)
    await playback(cjs, kind)
    await playback(esm.default, kind)
    for (const ext of ['.js','.mjs','.cjs']) {
      const file = '../characters/'+kind+ext
      const source = fs.readFileSync(require.resolve(file),'utf8')
      assert(size(file) < .5 * fullBytes, file+' should be under half the full gzip size')
      for (const [role,marker] of Object.entries(markers)) {
        assert.equal(source.includes(marker), role === kind, file+' unexpected rig membership '+role)
      }
    }
    console.log(kind, 'ESM gzip bytes', size('../characters/'+kind+'.mjs'))
  }
  console.log(samples, 'single-character ESM, CommonJS and browser SVG samples matched the full cast.')
}
main().catch(e=>{console.error(e);process.exitCode=1})
