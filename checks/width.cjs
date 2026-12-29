'use strict'
// Sample the projected distance between the two edges normal to each bend.
// The measurements are in the 352-unit drawing space, between stroke centers.
// At two equal 5.9-unit strokes, 14 units preserves at least 8.1 of white.
// The test runs in memory and never instruments the production file.
const fs=require('fs')
const input=fs.readFileSync(require('node:path').resolve(__dirname, '../middle.js'),'utf8')
const patch='const trail=ps=>{'
if(!input.includes('function flexArm('))throw Error('Build missing.')
const at=input.indexOf(patch,input.indexOf('function flexArm('))
if(at<0)throw Error(patch)
let obs={}, key,frame,phase
const scope={report:(n,k,A,B,C)=>{
 const label=key+'.'+n
 const o=obs[label]||{min:1e3}
 for(let i=0;i<=A.length-1;i++){
  const L=C[Math.max(i-1,0)],R=C[Math.min(i+1,A.length-1)],x=R[0]-L[0],y=R[1]-L[1],len=Math.hypot(x,y)||1
  const spacing=((A[i][1]-B[i][1])*x-(A[i][0]-B[i][0])*y)/len
  if(spacing<o.min){
   o.min=+spacing.toFixed(2)
   o.t=+phase.toFixed(3)
   o.f=frame
   o.i=i
   o.k=+k.toFixed(2)
   o.at=C[i].map(v=>v.toFixed(0)).join(',')
  }
 }
 obs[label]=o
}}
Function('globalThis',input.slice(0,at)+'globalThis.report(n,bend,A,B,C);'+input.slice(at))(scope)
const M=scope.MiddleManagement
for(const b of M.states.octo.slice(1).concat(['!Rejected','!Error'])){
 key=b
 for(const t0 of [0,.5,1,1.75,2.26,3.5,3.87,4.2,5.8,6.5,7.2])for(let i=1;i<60;i++){
  phase=t0+i/60
  frame=i
  M.transitionSVG('octo',b.startsWith('!')?'Approved':'Idle',b.replace('!',''),i/60,phase)
 }
 for(let i=0;i<480;i++){
  phase=i/60;frame=60
  M.frameSVG('octo',b.replace('!',''),phase)
 }
}
console.table(obs)

for(const [k,o] of Object.entries(obs)){
 if(!Number.isFinite(o.min)||o.min<14)throw Error(k+' at '+o.t+' s, frame '+o.f+' has a narrow bend')
}
if(Object.keys(obs).length!==40)throw Error('Unexpected set of motions using the flexible arm rig')
