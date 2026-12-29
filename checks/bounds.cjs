// Rasterize into an expanded viewBox so a cropped pose cannot hide an error.
'use strict'
const sharp=require('sharp'),assert=require('node:assert/strict')
require('../middle.js')
const M=globalThis.MiddleManagement,args=process.argv.slice(2)
const which=args.filter(a=>M.characters.includes(a))
const names=which.length?which:M.characters
const dense=args.includes('--full'),step=dense?1:6
function* frames(kind){
 for(const n of M.states[kind]){
  if(!which.length && M.characters.indexOf(kind)<3 && M.states[kind].indexOf(n)<14)continue
  for(let f=0;f<=480;f+=step)yield {label:n+' loop '+f,svg:M.frameSVG(kind,n,f/60)}
  if(n==='Idle')continue
  for(const a of ['Rejected','Error'].includes(n)?['Idle','Approved']:['Idle']){
   for(const offset of [0,1.69,4.83]){
    for(let f=1;f<60;f+=step)yield {label:a+' to '+n+' '+f+'@'+offset,svg:M.transitionSVG(kind,a,n,f/60,f/60+offset)}
   }
  }
 }
}
const crop='viewBox="0 0 352 352"'
async function test(kind){
 let total=0,failed=0,examples={}
 async function fits({label,svg}){
  const outer=svg.replace(crop,'viewBox="-48 -48 448 448" width="224" height="224"')
  const data=await sharp(Buffer.from(outer)).ensureAlpha().extractChannel('alpha').raw().toBuffer()
  for(let y=0;y<224;y++)for(let x=0;x<224;x++){
   if(x===24&&y>=24&&y<200)x=200
   if(data[y*224+x]>16){
    const key=label.split(/ \d/)[0]
    if(!examples[key])examples[key]=label+' near '+(2*x-48)+','+(2*y-48)
    failed++
    return
   }
  }
 }
 let queue=[]
 for(const item of frames(kind)){
  total++
  queue.push(fits(item))
  if(queue.length>=8)await Promise.all(queue.splice(0))
 }
 await Promise.all(queue)
 console.log(kind,total+' inspected, '+failed+' clipped',examples)
 return failed
}
async function run(){
 let errors=0
 for(const k of names)errors+=await test(k)
 assert.equal(errors,0,'Ink outside the crop')
}
run().catch(e=>{console.error(e.message.slice(0,220));process.exitCode=1})
