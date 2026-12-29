'use strict'
const fs=require('fs'),assert=require('node:assert/strict')
const jobs=new Map()
let ticket=0,clock=0
global.requestAnimationFrame=fn=>{jobs.set(++ticket,fn);return ticket}
global.cancelAnimationFrame=id=>jobs.delete(id)
require('../middle.js')
const M=MiddleManagement
const tick=(n=1)=>{for(let f=0;f<n;f++){clock+=1000/60
 for(const [id,cb] of [...jobs])if(jobs.delete(id))cb(clock)
}}
let reroutes=0,done=0
for(const [kind,states] of Object.entries(M.states)){
 const svg={setAttribute(){},remove(){}},bot=M.mount({firstElementChild:svg},kind)
 tick()
 for(let k=0;k<6;k++)for(const n of states){
  const before=svg.innerHTML;bot.set(n)
  assert.ok(svg.innerHTML===before,kind+' redirect '+n)
  tick([5,11,16,22,28,39][k]);reroutes++
  assert(!/(?:NaN|undefined|Infinity|opacity|filter=)/.test(svg.innerHTML))
 }
 bot.destroy();assert.equal(jobs.size,0)
 for(const a of states)for(const b of states)if(a!==b){
  clock=0;const bot=M.mount({firstElementChild:svg},kind,a);tick()
  bot.set(b);tick(60)
  const expected=M.frameSVG(kind,b,1,0).split('role="img">')[1].slice(0,-6)
  assert.ok(expected===svg.innerHTML,kind+' '+a+' '+b)
  bot.destroy();done++
 }
 assert.equal(jobs.size,0)
 clock=0
}
console.log(JSON.stringify({reroutes,completed:done}))
