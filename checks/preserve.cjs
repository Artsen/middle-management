// Pass only the trusted v4 source. The two scripts execute in this Node process.
'use strict'
const path=require('node:path'),assert=require('node:assert/strict')
if(!process.argv[2])throw Error('Supply the previous Full Cast v4 middle.js')
require(path.resolve(process.argv[2]))
const before=globalThis.MiddleManagement
require('../middle.js')
const after=globalThis.MiddleManagement
assert.deepEqual(after.characters,before.characters)
for(const [key,score] of Object.entries(before.actions))assert.deepEqual(after.actions[key],score)
const changed={
 boss:[],robot:['Orders','Rejected'],octo:['Writing'],
 ghost:['Thinking','Listening','Writing','Typing','Approved','Rejected'],
 skeleton:['Thinking','Writing','Typing','Rejected'],
 alien:['Thinking','Listening','Reading','Writing','Typing','Rejected']
}
let holds=0,moves=0,same=0,edits=0,routes=0
const step=process.argv.includes('--full')?1:10
for(const k of before.characters){
 assert.deepEqual(after.states[k].slice(0,before.states[k].length),before.states[k])
 for(const name of before.states[k]){
  assert.deepEqual(after.cues(k,name),before.cues(k,name))
  const change=changed[k].includes(name)
  if(change){
   assert(before.frameSVG(k,name,1.7)!==after.frameSVG(k,name,1.7),k+' '+name+' unchanged')
   edits++
  }else{
   same++
   for(let f=0;f<=480;f+=step){
    const args=[k,name,f/60]
    assert(before.frameSVG(...args)===after.frameSVG(...args),k+' '+name+' '+f)
    holds++
   }
  }
  for(const dest of before.states[k])if(name!==dest){
   assert.deepEqual(after.route(k,name,dest),before.route(k,name,dest))
   if(change||changed[k].includes(dest))continue
   routes++
   for(let f=0;f<=60;f+=step){
    const args=[k,name,dest,f/60,f/60+1.13]
    assert(before.transitionSVG(...args)===after.transitionSVG(...args),k+' '+name+' to '+dest+' '+f)
    moves++
   }
  }
 }
}
assert.equal(same,65)
assert.equal(edits,19)
console.log({changed:edits,preserved:same,identicalLoopSVGs:holds,identicalRoutes:routes,identicalTransitionSVGs:moves})
