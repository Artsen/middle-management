import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { gzipSync } from 'node:zlib'
import M, * as named from '@artsen/middle-management'

const require = createRequire(import.meta.url)
assert.equal(require('@artsen/middle-management'), M)
assert.equal(globalThis.MiddleManagement, M)
for (const [k, value] of Object.entries(M)) assert.equal(named[k], value, k)
const source = readFileSync(new URL('../middle.js', import.meta.url), 'utf8')
const classic = {}
vm.runInNewContext(source, classic)
assert.equal(M.characters.length, 6)
assert.equal(Object.keys(M.actions).length, 50)
// Compare every public cue tuple to the runtime score, including beat order.
const types = readFileSync(new URL('../index.d.ts', import.meta.url), 'utf8')
const tuples = types.matchAll(/^  readonly (\w+): readonly \[([^\]]+)\]$/gm)
const declared = Object.fromEntries(Array.from(tuples, ([, action, beats]) =>
  [action, Array.from(beats.matchAll(/'([^']+)'/g), ([, beat]) => beat)]))
assert.deepEqual(declared, M.actions)
assert.equal(M.duration, 1)
let frames = 0
for (const k of M.characters) {
  for (const n of M.states[k]) {
    for (const t of [0, 1.53, 4.21]) {
      assert.equal(classic.MiddleManagement.frameSVG(k,n,t), M.frameSVG(k,n,t))
      frames++
    }
  }
}
assert.equal(frames, 900)
assert.throws(() => M.route('boss', 'Idle', 'Unknown'), RangeError)
assert.equal(M.cues('dragon','Idle'), null)
assert(!Object.keys(require('../package.json').dependencies || {}).length)
console.log('Module, CommonJS and classic script agree on', frames, 'samples.')
console.log('Runtime bytes (gzip)', gzipSync(source).length)
