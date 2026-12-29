'use strict'
// Check paint at the SVG boundary and compare live clocks without wall-clock sleeps.
const assert = require('node:assert/strict')
const sharp = require('sharp')
const M = require('../index.cjs')
const frames = new Map(), listeners = new Set()
let now = 0, ticket = 0
global.requestAnimationFrame = fn => { frames.set(++ticket,fn); return ticket }
global.cancelAnimationFrame = id => frames.delete(id)
const media = {
  matches: false,
  addEventListener(event,fn) { assert.equal(event,'change'); listeners.add(fn) },
  removeEventListener(event,fn) { listeners.delete(fn) }
}
global.matchMedia = query => query.includes('color-scheme') ? media : {matches:false}
function tick(n=1){
  while(n--){
    assert.equal(frames.size,1)
    now += 1000/60
    for (const [id,fn] of [...frames]) if (frames.delete(id)) fn(now)
  }
}
function host(){
  const attrs = new Map()
  return { attrs, firstElementChild:{
    setAttribute(k,v){ attrs.set(k,v) },
    removeAttribute(k){ attrs.delete(k) },
    remove(){ this.removed=true }
  }}
}
async function run(){
  let paints=0
  for(const k of M.characters) for(const action of M.states[k]){
    const before = M.frameSVG(k,action,1.25)
    const light = M.frameSVG(k,action,1.25,1.25,{theme:'light'})
    const options = {stroke:'#193366',fill:'#ffc'}
    const expected = s => s.replaceAll('"black"','"#193366"').replaceAll('"white"','"#ffc"')
    assert.equal(light,before)
    assert.equal(M.frameSVG(k,action,1.25,1.25,options),expected(before))
    assert.equal(M.transitionSVG(k,'Idle',action,.63,.7,options),expected(M.transitionSVG(k,'Idle',action,.63,.7)))
    paints++
  }
  const still = opts => M.frameSVG('robot','Typing',1,1,opts)
  for(const bad of ['red','url(#a)','none','transparent','#1234','#00000000','#abc" onload="x','<script>',null,5]){
    assert.throws(()=>still({stroke:bad}),RangeError)
    assert.throws(()=>still({fill:bad}),RangeError)
  }
  assert.throws(()=>still({theme:'night'}),RangeError)
  assert.throws(()=>still({label:5}),TypeError)
  const safe = still({label:'"><script>& café',theme:'dark'})
  assert.match(safe,/aria-label="&quot;&gt;&lt;script&gt;&amp; café"/)
  assert(!safe.includes('<script'))
  assert(still({label:''}).includes('aria-hidden="true"'))
  for(const k of M.characters){
    const channels = []
    for(const theme of ['light','dark']){
      const svg = M.frameSVG(k,'Typing',1,1,{theme})
      const data = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer()
      const alpha = Buffer.alloc(data.length/4)
      let ink = 0, paper = 0
      for(let i=0;i<data.length;i+=4){
        alpha[i/4]=data[i+3]
        if(data[i+3]===255) data[i]>240?paper++:data[i]<15&&ink++
      }
      assert(ink>100 && paper>100)
      for(const p of [0,351,352*351,352*352-1]) assert.equal(alpha[p],0)
      channels.push(alpha)
    }
    assert(channels[0].equals(channels[1]),k+' changed opacity')
  }
  const nodes = M.characters.map(host)
  const actors = nodes.map((el,i)=>M.mount(el,M.characters[i],'Typing',{theme:'auto',label:'Working'}))
  assert.equal(listeners.size,6)
  const lead=actors[0], svg=nodes[0].firstElementChild
  lead.set('Scanning')
  tick(20)
  lead.pause()
  const pose = svg.innerHTML
  tick(5)
  media.matches=true
  for(const fn of listeners) fn()
  const dark=pose.replaceAll('"black"','"#ffffff"').replaceAll('"white"','"#000000"')
  assert.equal(svg.innerHTML,dark)
  assert.equal(still({theme:'auto'}),still({theme:'dark'}))
  assert.equal(nodes[0].attrs.get('aria-label'),'Working')
  assert.throws(()=>lead.appearance({stroke:'invalid'}),RangeError)
  assert.equal(svg.innerHTML,dark)
  lead.appearance({label:'',stroke:'#000'})
  assert.equal(nodes[0].attrs.get('aria-hidden'),'true')
  assert(!nodes[0].attrs.has('aria-label'))
  assert.equal(listeners.size,5)
  lead.appearance()
  assert(!nodes[0].attrs.has('aria-hidden'))
  assert.equal(nodes[0].attrs.get('aria-label'),'boss Scanning')
  assert.equal(svg.innerHTML,pose)
  for(const actor of actors) actor.pause()
  assert.equal(frames.size,0)
  lead.pause(false)
  actors[1].pause(false)
  const play=lead.sequence([{action:'Typing',ms:200},'Waving'],{onStep:({index})=>{
    if(index===1){ actors[1].destroy(); actors[2].pause(false) }
  }})
  tick(135)
  assert.equal(await play.finished,'completed')
  for(const actor of actors){actor.destroy();actor.destroy();actor.appearance({theme:'auto'})}
  assert.equal(frames.size,0)
  assert.equal(listeners.size,0)
  console.log(paints,'palettes and transitions, transparent edges, safe labels, live themes, shared frame dispatch and teardown passed.')
}
run().catch(e=>{console.error(e.message.slice(0,260),e.stack.split('\n').slice(-3));process.exitCode=1})
