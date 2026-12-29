// Compare the drawing just inside a direct move to its corresponding held
// pose, across different blink and gesture phases. Requires Sharp.
'use strict'
const sharp=require('sharp'),assert=require('node:assert/strict')
require('../middle.js')
const M=globalThis.MiddleManagement
const selected=process.argv.slice(2)
const actors=selected.length?selected:M.characters
const clocks=[0,.77,1.55,2.24,3.17,4.8,5.74,7.51]
let count=0,bad=0,worst=0
const raster=s=>sharp(Buffer.from(s)).flatten({background:'#fff'}).greyscale().raw().toBuffer()
async function test(k,a,b,end){
 let peak=0,when=0
 for(const t of clocks){
  const p=end?1-1e-6:1e-6
  const [s,r]=await Promise.all([M.transitionSVG(k,a,b,p,t),M.frameSVG(k,end?b:a,t)].map(raster))
  let err=0
  for(let i=0;i<s.length;i++)err+=Math.abs(s[i]-r[i])
  if(err/255>peak){peak=err/255;when=t}
  count++
 }
 worst=Math.max(peak,worst)
 if(peak>12){
  bad++
  console.log(k,a,b,end?'arrival':'departure','gap',peak.toFixed(2),'at',when)
 }
}
async function run(){
 for(const k of actors){
  const legacy=M.characters.indexOf(k)<3 && !selected.length
  const direct=M.states[k].slice(legacy?14:1).map(n=>['Idle',n]).concat(legacy?[]:[['Approved','Rejected'],['Approved','Error']])
  for(let i=0;i<direct.length;i+=3)
   await Promise.all(direct.slice(i,i+3).flatMap(([a,b])=>[0,1].map(end=>test(k,a,b,end))))
 }
 console.log(count+' near-endpoint pairs checked, largest equivalent pixel difference '+worst.toFixed(2)+'.')
 assert.equal(bad,0,'Visible endpoint differences')
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
