// Compare rendered loops across the seam, including the independent watch hand.
// Node and Sharp required.
'use strict'
const assert=require('node:assert/strict'),sharp=require('sharp')
require('../middle.js')
const M=globalThis.MiddleManagement,now=(k,n,t)=>M.frameSVG(k,n,t)
async function raster(s){
 return sharp(Buffer.from(s)).flatten({background:'#fff'}).greyscale().raw().toBuffer()
}
const distance=(a,b)=>{
 let total=0
 for(let i=0;i<a.length;i++) total+=Math.abs(a[i]-b[i])
 return total/255
}
async function run(){
 let worst=0,count=0
 const jumps=[]
 for(const k of M.characters){
  for(const n of M.states[k]){
   if(M.characters.indexOf(k)<3 && M.states[k].indexOf(n)<14)continue
   const period=k==='skeleton'?(n==='Watch'?12:6):8
   const pictures=await Promise.all([0,period,period-1e-6,1e-6].map(t=>raster(now(k,n,t))))
   const delta=Math.max(...pictures.slice(1).map(b=>distance(pictures[0],b)))
   worst=Math.max(worst,delta)
   if(delta>12)jumps.push([k,n,delta])
   count++
  }
 }
 console.log(count+' loop seams checked. Largest difference '+worst.toFixed(2)+' equivalent pixels.',jumps)
 assert.equal(jumps.length,0)
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
