// Real framework hydration and teardown, driven by a controlled frame clock.
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { h } from 'vue'
import { renderToString as vueHTML } from 'vue/server-renderer'
import { defineStatusActor } from '@artsen/middle-management/element'
import { StatusActor as ReactActor } from '@artsen/middle-management/react'
import { StatusActor as VueActor } from '@artsen/middle-management/vue'

assert.equal(defineStatusActor(), undefined, 'Registration must be safe without a DOM.')
const initial = { character:'robot', action:'Typing', label:'A & B', theme:'auto', facing:'right' }
const server = async props => [
  renderToString(createElement(ReactActor, props)),
  await vueHTML(h(VueActor, props))
]
for (const html of await server({ ...initial, label:'"><script>alert(1)</script>' })) {
  assert(!html.includes('<script>'))
  assert(html.includes('aria-label="&quot;&gt;&lt;script&gt;'))
}
for (const html of await server({ ...initial, label:'' })) assert(html.includes('aria-hidden="true"'))
const [reactHTML, vueMarkup] = await server(initial)
for (const html of [reactHTML, vueMarkup]) {
  assert(html.includes('aria-label="A &amp; B"'))
  assert(html.includes('<svg ') && html.includes('<path '))
}

const root = fileURLToPath(new URL('../', import.meta.url))
const all = `
  import { StatusActor as ReactActor } from '@artsen/middle-management/react'
  import { StatusActor as VueActor } from '@artsen/middle-management/vue'
  import { defineStatusActor as register } from '@artsen/middle-management/element'
`
const one = `
  import robot from '@artsen/middle-management/robot'
  import { createStatusActor as makeReact } from '@artsen/middle-management/react/factory'
  import { createStatusActor as makeVue } from '@artsen/middle-management/vue/factory'
  import { defineStatusActor } from '@artsen/middle-management/element/factory'
  const ReactActor = makeReact(robot), VueActor = makeVue(robot)
  const register = () => defineStatusActor(robot)
`
const setup = `
  import { StrictMode, createElement, createRef } from 'react'
  import { hydrateRoot } from 'react-dom/client'
  import { flushSync } from 'react-dom'
  import { h, shallowRef, createSSRApp, nextTick } from 'vue'

  const el = document.querySelector('mm-actor')
  const component = register()
  if (register() !== component) throw Error('Duplicate custom element')
  const react = document.getElementById('react')
  const vue = document.getElementById('vue')
  const ref = createRef()
  const view = (props) => createElement(StrictMode, null, createElement(ReactActor, { ...props, ref }))
  const app = hydrateRoot(react, view(window.initial))
  const data = shallowRef(window.initial), exposed = shallowRef(null)
  const vm = createSSRApp({ render: () => h(VueActor, { ...data.value, ref:exposed }) })
  vm.mount(vue)
  window.actors = () => [el.actor, ref.current, exposed.value?.actor]
  window.svgs = () => [el.shadowRoot, react, vue].map(node => node.querySelector('svg'))
  window.update = async props => {
    for (const key of ['character','action','facing','theme','stroke','fill','speed','paused','label']) {
      el[key] = props[key]
    }
    flushSync(() => app.render(view(props)))
    data.value = props
    await nextTick()
  }
  window.detach = () => {
    el.remove()
    app.unmount()
    vm.unmount()
    if (window.actors().some(Boolean)) throw Error('Leaked ref')
    document.body.append(el)
    if (!el.actor || !el.shadowRoot.querySelector('svg')) throw Error('Reconnect failed')
    el.remove()
  }
`

async function verify(browser, single) {
  const bundle = await build({
    stdin:{ contents:(single ? one : all) + setup, resolveDir:root },
    absWorkingDir:root, bundle:true, write:false, metafile:true, platform:'browser',
    define:{ __VUE_OPTIONS_API__:'true', __VUE_PROD_DEVTOOLS__:'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__:'true' }
  })
  if (single) {
    const paths = Object.keys(bundle.metafile.inputs)
    assert(!paths.includes('middle.js') && !paths.includes('index.mjs'), 'Factory pulled in full cast')
    assert.deepEqual(paths.filter(p => p.startsWith('characters/')), ['characters/robot.mjs'])
  }
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (['warning','error'].includes(msg.type())) errors.push(msg.text()) })
  try {
    await page.setContent(`<mm-actor character="robot" action="Typing" label="A &amp; B" theme="auto" facing="right">Waiting</mm-actor>
      <div id="react">${reactHTML}</div><div id="vue">${vueMarkup}</div>`)
    assert.equal(await page.locator('mm-actor').innerText(), 'Waiting')
    await page.evaluate(props => {
      // Set before registration. A stale own property would hide all later
      // attribute changes made by a host framework.
      document.querySelector('mm-actor').action = props.action
      window.initial = props
      let now = 0, n = 0
      const pending = new Map()
      window.requestAnimationFrame = fn => { pending.set(++n, fn); return n }
      window.cancelAnimationFrame = id => pending.delete(id)
      window.tick = count => {
        for (let k=0; k<count; k++) {
          now += 1000 / 60
          for (const [id, fn] of [...pending]) if (pending.delete(id)) fn(now)
        }
      }
      window.framesPending = () => pending.size
      // Exercise a runtime change in preferences as well as the initial value.
      let reduced = true
      const listeners = new Set()
      const media = window.matchMedia.bind(window)
      window.matchMedia = query => query.includes('reduced-motion') ? {
        get matches() { return reduced },
        addEventListener(_, fn) { listeners.add(fn) },
        removeEventListener(_, fn) { listeners.delete(fn) }
      } : media(query)
      window.motion = value => {
        reduced = value
        for (const fn of listeners) fn()
        return listeners.size
      }
    }, initial)
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    await page.waitForFunction(() => window.actors?.().every(Boolean), null, { polling:20, timeout:5000 })
    await page.evaluate(async single => {
      function ensure(value, message) { if (!value) throw Error(message) }
      const orig = actors(), art = svgs()
      const element = document.querySelector('mm-actor')
      ensure(!Object.hasOwn(element, 'action'), 'Element upgrade left a stale property')
      ensure(art.every(svg => svg.getAttribute('aria-label') === 'A & B'), 'Missing label')
      const hosts = [document.querySelector('mm-actor'), document.querySelector('#react span'), document.querySelector('#vue span')]
      for (const [i, host] of hosts.entries()) {
        ensure(art[i].getBoundingClientRect().width > 0, 'Invisible by default ' + i)
        host.style.width = '96px'
        ensure(art[i].getBoundingClientRect().width === 96, 'Cannot size actor ' + i)
      }
      ensure(!framesPending(), 'Initial reduced-motion preference ignored')
      ensure(motion(false) === 3, 'Wrong number of motion subscriptions')
      ensure(framesPending() === 1, 'Bindings must share one clock')
      tick(4)
      const jobs = orig.map(actor => actor.task('upload'))
      await update({ ...initial, theme:'dark', facing:'left', label:'', speed:2 })
      ensure(jobs.every(job => job.active), 'Rerender interrupted work')
      ensure(orig.every((a, i) => a === actors()[i] && a.facing === 'left'), 'Actor remounted')
      ensure(art.every((svg, i) => svg === svgs()[i] && svg.getAttribute('aria-hidden') === 'true'
        && svg.getAttribute('fill') === '#000000'), 'Palette or label did not update in place')
      await update({ character:'robot', paused:true, action:'Scanning', fill:'#efefef', stroke:'#428' })
      ensure(!framesPending() && jobs.every(job => !job.active), 'Pause or interruption failed')
      ensure(art.every(svg => svg.getAttribute('aria-label') === 'robot Scanning' &&
        svg.getAttribute('fill') === '#efefef' && svg.innerHTML.includes('#428')), 'Stale props')
      await update({ character:'robot', action:'Packing' })
      ensure(art.every(svg => svg.getAttribute('fill') === 'white'), 'Palette not reset')
      const busy = actors().map(a => a.sequence([{ action:'Orders', ms:1000 }]))
      tick(35)
      ensure(busy.every(x => x.active), 'Speed not reset')
      motion(true)
      ensure(!framesPending(), 'Preference change ignored')
      motion(false)
      tick(38)
      ensure(!busy.some(x => x.active), 'Playback failed to resume')
      if (!single) {
        const work = actors().map(a => a.task('ai'))
        await update({ character:'alien', action:'Reading' })
        ensure(work.every(t => !t.active), 'Character change left tasks running')
        ensure(orig.every((a, i) => a !== actors()[i]), 'Stale actor ref')
        ensure(svgs().every(svg => svg.innerHTML.includes('third-eye')), 'Wrong rig after change')
      }
      const playback = actors().map(a => a.sequence(['Waving'], { loops:Infinity }))
      detach()
      for (const job of playback) ensure(await job.finished === 'destroyed', 'Playback leaked')
      ensure(!motion(false) && !framesPending(), 'Leaked listener or animation frame')
    }, single)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH || undefined, args:['--disable-gpu'] })
try {
  await verify(browser, false)
  await verify(browser, true)
  console.log('Web Component, React and Vue passed SSR, hydration, shared playback, updates, reduced motion and teardown with full and Robot-only imports.')
} finally {
  await browser.close()
}
