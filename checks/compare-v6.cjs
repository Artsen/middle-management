// Run only with a trusted v6.1, v7 or v8 browser script.
'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
if (!process.argv[2]) throw Error('Provide a past middle.js file, optionally followed by --v7 or --v8')
require(path.resolve(process.argv[2]))
const base = globalThis.MiddleManagement
require('../middle.js')
const current = globalThis.MiddleManagement
let count = 0
const version = { '--v7':'v7.0.0', '--v8':'v8.0.0' }[process.argv[3] || ''] || 'v6.1.0'
assert.equal(Object.keys(base.actions).length, version === 'v6.1.0' ? 24 : 50)
assert.deepEqual(base.characters, current.characters)
for (const kind of base.characters) {
  for (const action of base.states[kind]) {
    assert.deepEqual(current.cues(kind,action), base.cues(kind,action))
    for (let f=0;f<=480;f++) {
      const args=[kind,action,f/60]
      assert(base.frameSVG(...args)===current.frameSVG(...args), args.join(' '))
      count++
    }
    for (const next of base.states[kind]) {
      if (next===action) continue
      for (const p of [0,.1,.25,.4,.55,.7,.95,1]) {
        const args=[kind,action,next,p]
        assert(base.transitionSVG(...args)===current.transitionSVG(...args), args.join(' '))
        count++
      }
    }
  }
}
console.log(count,'original frames and route samples byte-identical to', version)
