// Optional silent review movie. Use the same 60 Hz motion tracks as the player.
// Requires ffmpeg with libx264 in PATH, in addition to npm ci.
'use strict'
const sharp = require('sharp')
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const fs = require('node:fs')
const path = require('node:path')
const M = require('../index.cjs')
const list = Object.keys(M.actions).slice(24,50)
const fps = 30, span = fps * 4, w = 900, h = 1360
const dir = path.join(__dirname, '../dist')
const text = (x,y,t,size=24,anchor='start') =>
  `<text x="${x}" y="${y}" fill="black" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="${size}" text-anchor="${anchor}">${t}</text>`
async function frame(i) {
  const index = Math.floor(i/span)
  const action = list[index]
  const f = i%span, t = f/fps
  const last = (i+1 === span * list.length)
  const p = Math.min(1, t, (span-f-1)/fps)
  const heading = text(42,51,'MIDDLE MANAGEMENT   /   V7',21) +
    text(42,117,action,54) + text(w-42,106,String(index+1).padStart(2,'0')+' / '+list.length,30,'end')
  const spacing = (w-84+6)/list.length, bar = spacing-6
  const progress = list.map((_,j) => {
    const x = 42+j*spacing
    const ratio = j < index || last ? 1 : j > index ? 0 : (f+1)/span
    return `<path d="M${x} 150h${bar}" stroke="#ddd" stroke-width="6"/><path d="M${x} 150h${ratio*bar}" stroke="black" stroke-width="6"/>`
  }).join('')
  const cast = M.characters.map((k,j) => {
    const svg = p===1 ? M.frameSVG(k,action,t,t-1) : M.transitionSVG(k,'Idle',action,p,t)
    const cx = 235+430*(j%2), y=168+391*Math.floor(j/2)
    return `<g transform="translate(${cx-176} ${y})">${svg.replace(/^<svg[^>]*>/,'').slice(0,-6)}</g>`+
      text(cx,y+363,k[0].toUpperCase()+k.slice(1),24,'middle')
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="white">
    <rect width="100%" height="100%"/>${heading}${progress}
    <g stroke-linecap="round" stroke-linejoin="round">${cast}</g></svg>`
  return sharp(Buffer.from(svg)).greyscale().raw().toBuffer()
}
async function run(){
  fs.mkdirSync(dir,{recursive:true})
  const ff = spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','gray',
    '-s',w+'x'+h,'-r',String(fps),'-i','-','-an','-c:v','libx264','-threads','3','-preset','fast',
    '-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,'v7-preview.mp4')],
    {stdio:['pipe','ignore','inherit']})
  const done = once(ff,'close')
  try{
    for(let i=0;i<list.length*span;i+=3){
      const frames = await Promise.all([frame(i),frame(i+1),frame(i+2)])
      for(const buf of frames)if(!ff.stdin.write(buf))await once(ff.stdin,'drain')
      if(i%span===0)console.log(list[i/span])
    }
  }finally{ff.stdin.end()}
  const [code] = await done
  if(code!==0)throw Error('ffmpeg failed with code '+code)
}
run().catch(e=>{console.error(e);process.exitCode=1})
