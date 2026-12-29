// Optional local measurements. Timing is diagnostic, never a CI threshold.
'use strict'
const { gzipSync } = require('node:zlib')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const root = path.join(__dirname, '..')
const M = require('../index.cjs')
const files = ['middle.js', ...M.characters.map(k=>'characters/'+k+'.js')]
const sizes = files.map(file=>{
  const source=readFileSync(path.join(root,file))
  return { file, bytes:source.length, gzip:gzipSync(source,{level:9}).length }
})
async function measure(browser,file,count){
  const page = await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'no-preference'})
  try {
    await page.setContent('<style>div{width:96px;display:inline-block}svg{display:block;width:100%}</style>')
    await page.addScriptTag({path:path.join(root,file)})
    return await page.evaluate(async count=>{
      const M = window.MiddleManagement
      const actors=[], timings=[], intervals=[]
      const names=['Orders','Typing','Fixing','Drinking','Dancing','Scanning']
      const request=window.requestAnimationFrame.bind(window)
      const done=new Promise(resolve=>{
        let prev=0
        // Measure actual actor callbacks and a forced layout. The interval
        // between callbacks includes rendering and any missed refreshes.
        window.requestAnimationFrame=fn=>request(t=>{
          const start=performance.now()
          fn(t)
          document.body.getBoundingClientRect()
          if(prev)intervals.push(t-prev)
          prev=t
          timings.push(performance.now()-start)
          if(timings.length===140)resolve()
        })
      })
      for(let i=0;i<count;i++){
        const host=document.body.appendChild(document.createElement('div'))
        actors.push(M.mount(host,M.characters[i%M.characters.length],names[i%names.length],{
          theme:i%2?'dark':'light'
        }))
      }
      await done
      const mounted=document.querySelectorAll('svg[role="img"]').length
      for(const actor of actors)actor.destroy()
      const sample=timings.slice(20).sort((a,b)=>a-b)
      const ms=intervals.slice(-120).reduce((a,b)=>a+b,0)
      return {actors:count,mounted,medianMs:sample[59],p95Ms:sample[113],fps:Math.round(120000/ms)}
    },count)
  }finally{await page.close()}
}
;(async()=>{
  console.table(sizes)
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
  try {
    console.log('Chromium '+browser.version()+', Node '+process.version+', '+process.platform+' '+process.arch)
    const runs=[]
    for(const file of ['middle.js','characters/robot.js']){
      for(const n of [1,6,12]){
        const r=await measure(browser,file,n)
        assert.equal(r.mounted,n)
        runs.push({file,actors:n,medianMs:+r.medianMs.toFixed(2),p95Ms:+r.p95Ms.toFixed(2),fps:r.fps})
      }
    }
    console.table(runs)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
