// Run with Node to regenerate the comparison sheets from this exact library.
'use strict'
const fs=require('node:fs'),path=require('node:path')
require('./middle.js')
const M=MiddleManagement,root=path.join(__dirname,'strips')
fs.mkdirSync(root,{recursive:true})
const name=k=>k[0].toUpperCase()+k.slice(1)
const label=(x,y,msg,size,anchor='start',weight=600)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'">'+msg+'</text>'
const names=Object.keys(M.actions)
function sampleFrames(action,index){
 if(action==='Idle')return [0,84,146,244,362]
 if(action==='Reading')return [0,30,49,52,60]
 if(index<24)return [0,15,30,45,60]
 // Sample the same instants across all six rigs. A short startle and a
 // leisurely stretch need different samples to catch their middle poses.
 const times=M.characters.map(k=>Object.values(M.cues(k,action)))
 const middle=[1,2,3].map(beat=>{
  const sorted=times.map(row=>row[beat]).sort((a,b)=>a-b)
  return Math.round((sorted[2]+sorted[3])/2)
 })
 return [0,...middle,60]
}
for(const [i,action] of names.entries()){
 const frames=sampleFrames(action,i)
 let output='<svg xmlns="http://www.w3.org/2000/svg" width="1820" height="2416" viewBox="0 0 1820 2416" font-family="Arial,DejaVu Sans,sans-serif" stroke-linecap="round" stroke-linejoin="round">'
 output+='<rect width="100%" height="100%" fill="white"/>'
 output+=label(28,62,action,44)+label(1788,59,'MIDDLE MANAGEMENT   /   '+String(i+1).padStart(2,'0')+' OF '+names.length,21,'end')
 for(const [j,f] of frames.entries())output+=label(206+352*j,114,'Frame '+String(f).padStart(2,'0'),22,'middle',500)
 for(const [r,k] of M.characters.entries()){
  const y=142+r*378
  output+='<path d="M30 '+(y-9)+'h1760" stroke="#ddd" stroke-width="2"/>'
  for(const [j,f] of frames.entries()){
   const svg=action==='Idle'?M.frameSVG(k,action,f/60):M.transitionSVG(k,'Idle',action,f/60)
   const pic=svg.replace(/^<svg[^>]*>/,'').slice(0,-6).replaceAll('mm-octo-cap','mm-octo-cap-'+j)
   const x=30+j*352
   const cue=action==='Idle'?'Idle':name(M.beatAt(k,action,f/60))
   output+='<g transform="translate('+(x+10)+' '+y+') scale(.94)" fill="white">'+pic+'</g>'
   output+=label(x+176,y+351,name(k)+'  /  '+cue,21,'middle',600)
  }
 }
 fs.writeFileSync(path.join(root,String(i+1).padStart(2,'0')+'-'+action+'.svg'),output+'</svg>')
}

const resting=path.join(__dirname,'idle')
fs.mkdirSync(resting,{recursive:true})
for(const k of M.characters)fs.writeFileSync(path.join(resting,name(k)+'.svg'),M.frameSVG(k,'Idle',0))
