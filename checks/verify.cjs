#!/usr/bin/env node
// node checks/verify.cjs                 Fast, no dependencies.
// node checks/verify.cjs --full          Check every 60 Hz frame over eight seconds.
// node checks/verify.cjs --clip          Also rasterize selected frames on a padded
//                                        canvas. Requires the optional sharp package.
'use strict'
const assert = require('node:assert/strict')
require('../middle.js')
const m = globalThis.MiddleManagement
const dense = process.argv.includes('--full')
const raster = process.argv.includes('--clip')
const sharp = raster ? require('sharp') : null
const cast = ['boss', 'robot', 'octo','ghost','skeleton','alien']
const original = ['Idle','Orders','Waiting','Watch','Talking','Listening','Thinking','Reading',
                 'Writing','Typing','Experiment','Approved','Rejected','Error',
                 'Searching','Sleeping','Waking','Worried','Panicking','Relieved','Crying','Confused','Celebrating','Facepalm']
const additions = [
  'Scanning','Digging','Building','Fixing','Calculating','Sorting','Painting','Packing',
  'Delivering','Inspecting','Cleaning','Suspicious','Surprised','Frustrated','Embarrassed',
  'Amazed','Bored','Drinking','Pacing','Peeking','Hiding','Dancing','Meditating','Dizzy',
  'Shrugging','Waving'
]
const actions = original.concat(additions)
const clips = []
let loops = 0, routes = 0, direct = 0, checked = 0
function check(svg, kind, label, clip) {
  checked++
  assert(svg.startsWith('<svg ') && svg.endsWith('</svg>') && svg.includes('viewBox="0 0 352 352"'), label+' invalid root')
  assert(svg.length > (cast.indexOf(kind)<3 ? 3000 : 1000) && svg.includes('<path '), label+' missing artwork')
  assert(!/undefined|NaN|Infinity|opacity\s*[=:]|<script|<image/.test(svg), label+' invalid value or fade')
  if (kind === 'octo') {
    const limbs = [...svg.matchAll(/data-part="tentacle(\d+)"/g)].map(x=>x[1])
    assert(limbs.sort().join(',') === '1,2,3,4,5,6,7,8', label+' tentacles '+limbs)
    for (const part of ['mantle','cup']) assert(svg.includes('data-part="'+part+'"'), label+' lost '+part)
  }
  if (raster && clip) clips.push({svg,label})
}
function test(kind) {
  assert.deepEqual([...m.states[kind]].sort(), [...actions].sort())
  assert(m.frameSVG(kind,'Success',.8) === m.frameSVG(kind,'Approved',.8), kind+' alias')
  const signatures = new Map()
  for (const a of actions) {
    const id = kind+' '+a
    const keys = m.cues(kind,a)
    assert.deepEqual(Object.keys(keys), m.actions[a], id+' score')
    let prior = -1
    for (const [beat,frame] of Object.entries(keys)) {
      assert(frame > prior && frame < 60 && m.beatAt(kind,a,frame/60) === beat, id+' '+beat)
      prior = frame
    }
    const start = m.frameSVG(kind,a)
    const added = additions.includes(a)
    if (added) {
      assert.equal(Object.keys(keys).length, 4, id+' four cues')
      assert.equal(m.frameSVG(kind,a.toLowerCase()), start, id+' canonical name')
    }
    // Reject duplicate performances, including any silent fallback to Idle.
    const signature = start + m.frameSVG(kind,a,.71) + m.frameSVG(kind,a,2.18)
    assert(!signatures.has(signature), id+' duplicates '+signatures.get(signature))
    signatures.set(signature,a)
    // Preserve v5 anchors. On the two toe-tapping loops the Boss pivots
    // a shoe about its ankle. Check the rigid path, allowing rotation.
    // Octo can raise the coffee arm in v6. The mantle and eight individually
    // identified tentacles are still required on every sample.
    const tap = kind==='boss' && ['Panicking','Celebrating'].includes(a)
    // New walks, kicks and jumps move the shoes and chest. Keep the same
    // paths and scales, allowing translation and rotation at their joints.
    const anchor = (svg,part) => {
      const i = svg.indexOf('data-part="'+part+'"')
      assert(i>=0, id+' missing '+part)
      const fragment = svg.slice(i,svg.indexOf('</g>',i)+4)
      if (added) {
        assert(fragment.includes('<path '), id+' missing '+part+' drawing')
        return fragment.replace(/(?:translate|rotate)\([^)]+\)/g,'')
      }
      if (tap && part.endsWith('Foot')) return fragment.match(/<path [^>]+>/)[0]
      return fragment
    }
    const fixed = cast.indexOf(kind)>=3 ? [] : (kind==='octo' ? (actions.indexOf(a)<14 ? ['tentacle8'] : []) : ['leftFoot','rightFoot','body']).map(part=>[part,anchor(start,part)])
    const mantle = kind==='octo' && start.match(/data-part="mantle".*?(<path [^>]+>)/)[1]
    let animated = false
    for (let f=0; f<=480; f+=dense?1:6) {
      const svg = m.frameSVG(kind,a,f/60)
      check(svg,kind,id+' loop '+f, f%42===0)
      for (const [part,fragment] of fixed)
        assert(anchor(svg,part)===fragment, id+' changed '+part+' at '+f)
      if (mantle) assert(svg.includes(mantle), id+' changed mantle at '+f)
      if (svg !== start) animated = true
      if (f%120===0) assert(svg === m.frameSVG(kind,a,f/60), id+' unstable replay')
    }
    assert(animated, id+' static loop')
    loops++
    assert.deepEqual(m.route(kind,a,a), [a])
    for (const b of actions) {
      if (a===b) continue
      const edge = a==='Idle' || b==='Idle' ||
        (a==='Approved' && ['Error','Rejected'].includes(b)) ||
        (b==='Approved' && ['Error','Rejected'].includes(a))
      const move = id+' to '+b
      assert.deepEqual(m.route(kind,a,b), edge?[a,b]:[a,'Idle',b], move)
      assert(m.canAnimate(kind,a,b), move+' unavailable')
      routes++
      const draw = (p,t) => m.transitionSVG(kind,a,b,p,t)
      // heldSeconds is zero on entry, even if the world clock is mid-sweat.
      for (const [p,name] of [[0,a],[1,b]]) {
        assert(draw(p,2.49) === m.frameSVG(kind,name,2.49,0), move+' endpoint '+p)
      }
      if (!edge) {
        assert(draw(.4,.31) === m.frameSVG(kind,'Idle',.31), move+' did not cross Idle')
        for (const p of [.22,.73]) check(draw(p,p),kind,move+' at '+p)
        continue
      }
      direct++
      if (actions.indexOf(a)>actions.indexOf(b)) continue
      for (let f=1; f<60; f++) {
        const p=f/60, t=.23+p, svg=draw(p,t)
        check(svg,kind,move+' frame '+f, f%6===0 || f===1 || f===59)
        assert(svg===m.transitionSVG(kind,b,a,1-p,t),move+' reverse mismatch at '+f)
      }
    }
  }
}
async function bounds({svg,label}) {
  // Additional transparent border exposes any ink the normal viewBox would trim.
  const padded = svg.replace('viewBox="0 0 352 352"', 'viewBox="-24 -24 400 400" width="400" height="400"')
  const data = await sharp(Buffer.from(padded)).ensureAlpha().extractChannel('alpha').raw().toBuffer()
  for (let y=0; y<400; y++) {
    for (let x=0; x<400; x++) {
      if (y>=24 && y<376 && x===24) x=376
      if (data[y*400+x]>8) throw Error(label+' clipped at '+(x-24)+','+(y-24))
    }
  }
}
async function run() {
  assert.deepEqual([...m.characters].sort(), [...cast].sort())
  for (const action of additions) {
    const timing = cast.map(kind => Object.values(m.cues(kind,action)).join(','))
    assert.equal(new Set(timing).size, cast.length, action+' reused another performer’s timing')
  }
  for (const kind of cast) test(kind)
  assert.equal(loops,300)
  assert.equal(routes,14700)
  assert.equal(direct,612)
  console.log(loops+' loops, '+routes+' routes, '+direct+' direct moves including reverses, '+checked+' SVG samples passed.')
  for (let n=0; n<clips.length; n+=6) await Promise.all(clips.slice(n,n+6).map(bounds))
  if (raster) console.log(clips.length+' padded raster samples stayed inside 352 × 352.')
}
run().catch(e=>{console.error(e.message); process.exitCode=1})
