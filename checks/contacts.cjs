// Render each Robot part in its own cell. Count shared, opaque pixels
// at the two shoulders, elbows and wrists, including subframes.
'use strict'
const assert=require('node:assert/strict'),sharp=require('sharp')
require('../middle.js')
const M=MiddleManagement
function part(s,n){
 const start=s.indexOf('<g data-part="'+n+'">')
 assert(start>=0,n)
 const tokens=/<g\b|<\/g>/g
 tokens.lastIndex=start
 let level=0,m
 while((m=tokens.exec(s))){
  level+=m[0]==='<g'?1:-1
  if(!level)return s.slice(start,tokens.lastIndex)
 }
 throw Error(n+' missing end')
}
const pairs=[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6]]
const keys=['body','leftUpper','leftFore','leftHand','rightUpper','rightFore','rightHand']
const minimum=pairs.map(()=>Infinity)
const W=352,H=352
async function contact(svg,i){
 let sheet='<svg width="'+W+'" height="'+H*keys.length+'" xmlns="http://www.w3.org/2000/svg" fill="white" stroke-linecap="round" stroke-linejoin="round">'
 for(const [j,k] of keys.entries())sheet+='<g transform="translate(0 '+(j*H)+')">'+part(svg,k)+'</g>'
 const p=await sharp(Buffer.from(sheet+'</svg>')).ensureAlpha().extractChannel('alpha').raw().toBuffer()
 for(const [j,[a,b]] of pairs.entries()){
  let shared=0
  for(let y=0;y<W*H;y++)if(p[y+W*H*a]>=248&&p[y+W*H*b]>=248)shared++
  minimum[j]=Math.min(minimum[j],shared)
  assert(shared>=20,'Weak contact '+keys[a]+' and '+keys[b]+' at '+i+' ('+shared+' px)')
 }
}
async function run(){
 const views=[]
 for(let i=0;i<=240;i++)views.push(M.transitionSVG('robot','Idle','Orders',i/240,i/240))
 for(let i=0;i<360;i++)views.push(M.frameSVG('robot','Orders',i/60))
 // Check the new gestures with their real tool and hand layers in place.
 for(const name of M.states.robot.slice(24)){
  for(let i=1;i<60;i+=6)views.push(M.transitionSVG('robot','Idle',name,i/60,i/60))
  for(let i=0;i<480;i+=37)views.push(M.frameSVG('robot',name,i/60))
 }
 for(let i=0;i<views.length;i+=5)await Promise.all(views.slice(i,i+5).map((s,j)=>contact(s,i+j)))
 console.log(views.length+' samples. Minimum overlap at the two shoulders, elbows and wrists',minimum)
 const signal=[]
 for(let f=0;f<480;f++){
  const svg=M.frameSVG('alien','Typing',f/60)
  for(const name of ['lid','keyboard'])assert.equal(svg.split('data-part="'+name+'"').length-1,4)
  for(const n of [0,1,2,3])assert(svg.includes('data-part="laptop-'+n+'"'))
  assert(M.frameSVG('alien','Reading',f/60).includes('data-part="third-eye"'))
  signal.push(part(M.frameSVG('alien','Listening',f/60),'waveform'))
 }
 // A repeating waveform can revisit earlier drawings. Each successive sample
 // must change, including where the loop wraps.
 signal.forEach((s,i)=>assert(s!==signal[(i+1)%signal.length],'Frozen waveform at '+i))
 console.log('Four laptops, third eye and live waveform passed. Distinct waveform drawings',new Set(signal).size)
}
run().catch(e=>{console.error(e.message.slice(0,197));process.exitCode=1})
