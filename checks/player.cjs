'use strict'
// Optional interaction checks. Run with Playwright installed, optionally set
// CHROMIUM_PATH to a compatible local Chromium executable.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const pagePath=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))
const url=pathToFileURL(pagePath).href
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']})
 const errors=[]
 try{
  const p=await browser.newPage({viewport:{width:1120,height:820}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
  p.on('request',req=>{if(!req.url().startsWith('file:'))errors.push('External request')})
  p.setDefaultTimeout(12000)
  await p.addStyleTag({content:'*{transition:none!important}'})
  await p.goto(url)
  const mode=s=>p.click('[data-mode='+s+']')
  const pick=s=>p.click('#bank button:text-is("'+s+'")')
  const current=()=>p.locator('#stage select').evaluateAll(nodes=>nodes.map(el=>el.value))
  const active=()=>p.locator('#bank button[aria-pressed=true]').allTextContents()
  const rows=n=>p.locator('#stage svg[role=img]').count().then(v=>assert.equal(v,n))
  const flipped=kind=>p.locator('[data-kind='+kind+'] .figure>svg').evaluate(svg=>
    svg.childElementCount===1&&svg.firstElementChild.getAttribute('transform')==='translate(352 0) scale(-1 1)')
  const turn=async kind=>{
   const button=p.locator('[data-kind='+kind+'] .flip')
   const before=await button.getAttribute('data-facing')
   const to=before==='left'?'right':'left'
   assert.equal(await button.getAttribute('aria-label'),'Face '+kind[0].toUpperCase()+kind.slice(1)+' '+to)
   const mirrored=await flipped(kind)
   await button.click()
   assert.equal(await button.getAttribute('data-facing'),to)
   assert.equal(await flipped(kind),!mirrored)
  }
  await rows(6)
  assert.deepEqual(await current(),Array(6).fill('Idle'))
  const list=await p.locator('#bank button').allTextContents()
  assert.equal(list.length,24)
  await p.click('#toggle')
  assert.equal(await flipped('boss'),false)
  await turn('boss')
  assert.equal(await flipped('robot'),false)
  assert.deepEqual(await current(),Array(6).fill('Idle'))
  for(const name of list){
   await pick(name)
   assert.deepEqual(await current(),Array(6).fill(name))
   assert.deepEqual(await active(),[name])
  }
  await p.selectOption('[data-kind=boss] select','Reading')
  assert.deepEqual(await current(),['Reading',...Array(5).fill('Facepalm')])
  assert.equal((await active()).length,0)
  await p.selectOption('#lineup','new')
  await rows(3)
  await pick('Reading')
  await p.selectOption('[data-kind=skeleton] select','Listening')
  assert.deepEqual(await current(),['Reading','Listening','Reading'])
  await p.selectOption('#lineup','classic')
  assert.deepEqual(await current(),['Reading','Facepalm','Facepalm'])
  await p.selectOption('#lineup','all')
  assert.deepEqual(await current(),['Reading','Facepalm','Facepalm','Reading','Listening','Reading'])
  assert.equal(await flipped('boss'),true)
  await p.click('#toggle')
  await p.selectOption('#speed','.5')
  for(const name of ['Orders','Approved','Error','Reading','Typing'])await pick(name)
  await mode('compare')
  assert.deepEqual(await active(),['Typing'])
  await p.click('[data-kind=octo] .beats button:text-is("Retrieve")')
  const pos=()=>p.locator('#frame').inputValue().then(Number)
  assert.equal(await pos(),34)
  assert.equal(await flipped('boss'),true)
  await turn('boss')
  await turn('octo')
  assert.equal(await pos(),34)
  await p.click('#back');assert.equal(await pos(),33)
  assert.equal(await flipped('octo'),true)
  await p.click('#next');assert.equal(await pos(),34)
  for(const name of list){
   await pick(name)
   await rows(6)
   assert.equal(await p.locator('.beats [aria-current=step]').count(),6)
  }
  await mode('solo')
  await rows(1)
  assert.equal(await flipped('octo'),true)
  await turn('octo')
  for(const k of ['boss','robot','octo','ghost','skeleton','alien']){
   await p.selectOption('.character',k)
   await pick('Experiment')
   assert.equal(await p.getAttribute('.actor','data-kind'),k)
  }
  await mode('swap');await rows(2)
  await p.selectOption('[aria-label="Left character"]','skeleton')
  await turn('skeleton')
  await p.selectOption('[aria-label="Right character"]','alien')
  assert.deepEqual(await current(),['skeleton','Typing','alien','Orders'])
  await p.selectOption('[aria-label="Left character"]','alien')
  assert.deepEqual(await current(),['alien','Typing','skeleton','Orders'])
  await p.selectOption('[aria-label="Right action"]','Sleeping')
  await p.selectOption('[aria-label="Left action"]','Searching')
  assert.deepEqual(await current(),['alien','Searching','skeleton','Sleeping'])
  assert.equal(await flipped('skeleton'),true)
  await p.selectOption('#speed','1')
  await mode('live')
  await p.click('#newTour')
  assert.deepEqual(await active(),['Searching'])
  await pick('Facepalm')
  assert.equal(await p.textContent('#bankLabel'),'Playing 10 / 10')
  await pick('Reading')
  assert.equal(await p.textContent('#bankLabel'),'Playing 08 / 24')
  await mode('tour')
  assert.deepEqual(await active(),['Idle'])
  await p.waitForSelector('#bank button[aria-pressed=true]:text-is("Orders")')
  await pick('Typing')
  assert.deepEqual(await active(),['Typing'])
  await turn('robot')
  await mode('live')
  assert.equal(await flipped('robot'),true)
  await p.click('#reset')
  assert.equal(await flipped('robot'),false)
  assert.equal(await flipped('skeleton'),false)
  assert.deepEqual(await current(),Array(6).fill('Idle'))
  for(const width of [320,360,390,768,812,1024,1400]){
   await p.setViewportSize({width,height:844})
   for(const m of ['live','compare','solo','swap','tour']){
    await mode(m)
    await pickIfAvailable(m)
    const failures=await p.evaluate(()=>{
     const overflow=[]
     if(document.documentElement.scrollWidth>innerWidth)overflow.push('page')
     for(const el of document.querySelectorAll('button,h2,.names,.actor,.beats,.transport,.figure,#pad')){
      if(!el.offsetWidth)continue
      const box=el.getBoundingClientRect()
      if(box.left<-.5||box.right>innerWidth+.5||el.scrollWidth>el.clientWidth+1)overflow.push(el.className+' '+el.innerText.slice(0,25))
     }
     return overflow
    })
    assert.deepEqual(failures,[],m+' '+width+' '+failures.join(','))
   }
  }
  async function pickIfAvailable(m){
   if(m!=='swap') await pick('Celebrating')
  }
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.goto(url+'#octo');await p.reload()
  assert.equal((await p.textContent('#toggle')).trim(),'Play')
  assert.equal(await pos(),336)
  for(const k of ['ghost','skeleton','alien']){
   await p.goto(url+'#'+k);await p.reload()
   assert.equal(await p.getAttribute('.actor','data-kind'),k)
   assert.equal(await pos(),82)
  }
  await p.goto(url+'#v6');await p.reload()
  assert.deepEqual(await active(),['Searching'])
  assert.equal((await p.textContent('#toggle')).trim(),'Play')
  await p.goto(url+'#new');await p.reload()
  assert.deepEqual(await current(),['Idle','Idle','Idle'])
  assert.deepEqual(errors,[])
  console.log('Passed all 5 modes, 24 actions, independent control, facing, playback, timeline, 7 viewport sizes and reduced motion. No external requests.')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e.message);process.exitCode=1})
