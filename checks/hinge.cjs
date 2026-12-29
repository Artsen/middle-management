'use strict'
// Inspect the same projected corners the SVG renderer uses. No runtime test API.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'../middle.js'),'utf8')
const scope={}
const audited=src.replace("return {deck:computer,lid:part('lid',lid),keys,pads,L,R}",
 "globalThis.pose={outline,deck:deck(0,0,W,D),pads,hits,angle};$&")
Function('globalThis',audited)(scope)
const M=scope.MiddleManagement
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const checks={steps:0,maxHingeGap:0,maxClosedGap:0,pressSamples:[0,0,0,0],maxTipOffset:0}
function inspect(){
 const {outline,deck,angle}=scope.pose
 checks.steps++
 for(const p of [0,1])checks.maxHingeGap=Math.max(checks.maxHingeGap,dist(outline[p],deck[p]))
 if(angle===0)for(let p=0;p<4;p++)checks.maxClosedGap=Math.max(checks.maxClosedGap,dist(outline[p],deck[p]))
}
const retrieve=M.cues('octo','Typing').retrieve
for(let j=0;j<4*retrieve;j++)assert.ok(!M.transitionSVG('octo','Idle','Typing',j/240).includes('data-part="keyboard"'))
for(let j=4*retrieve;j<=240;j++){
 M.transitionSVG('octo','Idle','Typing',j/240)
 inspect()
}
for(let f=0;f<480;f++){
 const svg=M.frameSVG('octo','Typing',f/60)
 const {hits,pads}=scope.pose
 inspect()
 assert.equal(svg.match(/data-part="tentacle\d"/g).length,8)
 for(let i=0;i<4;i++){
  if(hits[i]<.9999)continue
  const text=svg.split('data-part="tentacle'+(i+3)+'"><path d="')[1].split('"')[0]
  const n=text.match(/-?[\d.]+/g).map(Number)
  let contact=-Infinity
  for(let j=0;j<=64;j++){
   const a=j/64,b=1-a
   contact=Math.max(contact,n[7]*b**3+3*n[9]*a*b*b+3*n[11]*a*a*b+n[13]*a**3)
  }
  const delta=dist([(n[6]+n[12])*.5,contact],pads[i])
  checks.maxTipOffset=Math.max(checks.maxTipOffset,delta)
  checks.pressSamples[i]++
 }
}
assert.equal(checks.maxHingeGap,0)
assert.equal(checks.maxClosedGap,0)
assert.ok(checks.pressSamples.every(n=>n>0))
assert.ok(checks.maxTipOffset<2)
console.log(JSON.stringify(checks,null,2))
