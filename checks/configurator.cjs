'use strict'
// The editor runs offline. Exercise both source and standalone builds with no
// framework or CDN. checks/snippets.mjs runs the generated examples separately.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')
const url = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-gpu'] })
  try {
    const p = await browser.newPage({ colorScheme: 'light', reducedMotion: 'no-preference' })
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    p.on('request', r => { if (!/^(file|blob):/.test(r.url())) errors.push(r.url()) })
    p.setDefaultTimeout(6000)
    await p.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
        writeText: async text => { window.lastCopy = text }
      }})
    })
    await p.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await p.goto(url + '#configure')
    const preview = p.locator('#previewActor > svg')
    const code = () => p.inputValue('#snippet')
    const format = name => p.click('[data-format=' + name + ']')
    const theme = name => p.click('[data-theme=' + name + ']')
    const mode = name => p.click('[data-mode=' + name + ']')
    const hasWarning = () => p.getAttribute('#contrast', 'data-warning')
    const controls = p.locator('#configure')

    assert(await controls.isVisible())
    assert.equal(await preview.count(), 1)
    assert.equal(await preview.getAttribute('aria-label'), 'Robot typing')
    assert.equal(await preview.getAttribute('fill'), '#000000')
    assert.match(await code(), /import \{ mount \} from '@artsen\/middle-management\/robot'/)
    assert.match(await code(), /mount\(host, 'robot', 'Typing'/)
    assert.equal(await p.locator('#cfgCharacter option').count(), 6)
    assert.equal(await p.locator('#cfgAction option').count(), 50)
    assert.deepEqual(await p.locator('[data-format]').evaluateAll(nodes => nodes.map(n => n.dataset.format)),
      ['js','html','element','react','vue','svg'])

    // Motion uses the real runtime clock, while the editor can pause mid-loop.
    const initial = await preview.innerHTML()
    await p.clock.runFor(370)
    assert(initial !== await preview.innerHTML(), 'Preview should play initially')
    await p.click('#previewToggle')
    const stopped = await preview.innerHTML()
    await p.clock.runFor(500)
    assert(stopped === await preview.innerHTML(), 'Pause should freeze the drawing')
    assert.match(await code(), /actor\.pause\(\)/)

    // Verify each action with the real menus, including every optgroup. Compare
    // paused preview geometry against the exported first settled frame.
    await format('svg')
    const count = await p.evaluate(() => {
      const select = (id, value) => {
        const e = document.getElementById(id)
        e.value = value
        e.dispatchEvent(new Event('change'))
      }
      const sample = document.createElement('div')
      let total = 0
      for (const kind of MiddleManagement.characters) {
        select('cfgCharacter', kind)
        for (const name of Object.keys(MiddleManagement.actions)) {
          select('cfgAction', name)
          const image = document.querySelector('#previewActor > svg')
          const code = document.getElementById('snippet').value
          sample.innerHTML = code
          const saved = sample.querySelector('svg[role=img]')
          const label = kind + ' ' + name.toLowerCase()
          if (image.getAttribute('aria-label').toLowerCase() !== label ||
              saved.getAttribute('aria-label') !== image.getAttribute('aria-label') ||
              image.innerHTML !== saved.innerHTML || /NaN|Infinity/.test(code)) {
            throw Error('Unexpected preview or export for ' + label)
          }
          total++
        }
      }
      return total
    })
    assert.equal(count, 300)
    await format('js')
    await p.selectOption('#cfgCharacter', 'alien')
    await p.selectOption('#cfgAction', 'Reading')
    await p.selectOption('#cfgFacing', 'right')
    await p.selectOption('#previewSpeed', '.5')
    const size = p.getByRole('slider', { name: 'Size', exact: true })
    await size.fill('160')
    await size.press('ArrowRight')
    assert.equal(await size.getAttribute('aria-valuetext'), '164 pixels')
    assert.equal((await preview.boundingBox()).width, 164)
    assert.equal(await p.textContent('#sizeValue'), '164 px')
    assert.match(await code(), /actor\.speed\(0\.5\)/)
    assert.match(await code(), /facing: "right"/)
    assert.match(await code(), /width: '164px'/)

    await theme('light')
    assert.equal(await preview.getAttribute('fill'), 'white')
    await theme('auto')
    assert.match(await code(), /theme: "auto"/)
    await p.emulateMedia({ colorScheme: 'dark' })
    await p.waitForFunction(() => document.querySelector('#cfgStroke').value === '#ffffff')
    assert.equal(await preview.getAttribute('fill'), '#000000')
    assert.equal(await hasWarning(), 'false')
    await p.fill('#cfgStroke', '#111')
    assert.equal(await hasWarning(), 'true')
    assert.match(await p.textContent('#contrast'), /3:1/)
    await p.fill('#cfgFill', 'fff')
    assert.equal(await hasWarning(), 'true') // still dark on dark outside the outline
    await p.fill('#cfgBackdrop', '#ffffee')
    assert.equal(await hasWarning(), 'false')
    assert.match(await code(), /stroke: "#111111"/)
    assert.match(await code(), /fill: "#ffffff"/)
    assert.doesNotMatch(await code(), /#ffffee/)
    const valid = await code()
    await p.fill('#cfgStroke', '#xyz')
    assert.equal(await p.getAttribute('#cfgStroke', 'aria-invalid'), 'true')
    assert.equal(await code(), valid)
    await p.keyboard.press('Tab')
    assert.equal(await p.inputValue('#cfgStroke'), '#111111')
    await p.getByLabel('Pick stroke').fill('#123abc')
    assert.equal(await p.inputValue('#cfgStroke'), '#123abc')
    assert((await preview.innerHTML()).includes('#123abc'))
    await p.click('#clearPalette')
    assert.equal(await p.inputValue('#cfgStroke'), '#ffffff')
    assert.equal(await p.inputValue('#cfgFill'), '#000000')
    assert.equal(await p.inputValue('#cfgBackdrop'), '#171715')
    assert.doesNotMatch(await code(), /stroke:|fill:/)

    const label = 'Processing "\u2028</script><img src=x>" & checking'
    await p.fill('#cfgLabel', label)
    assert.equal(await preview.getAttribute('aria-label'), label)
    assert.equal(await p.textContent('#previewCaption'), label)
    assert.equal(await p.locator('#configure img').count(), 0)
    for (const name of ['js','html','element','react','vue','svg']) {
      await format(name)
      const sample = await code()
      assert(!sample.includes('<img'), name + ' should escape the label')
      if (name !== 'svg') {
        assert(sample.includes('alien') && sample.includes('Reading'))
        assert(sample.includes('0.5') && sample.includes('164px'))
        assert(/actor\.pause\(\)|paused/.test(sample), name + ' should preserve explicit pause')
      }
    }
    const svg = await code()
    const xml = await p.evaluate(text => {
      const root = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement
      return [root.localName, root.getAttribute('aria-label'), root.getAttribute('width'), root.getAttribute('height')]
    }, svg)
    assert.deepEqual(xml, ['svg', label, '164', '164'])
    const downloading = p.waitForEvent('download')
    await p.click('#saveSVG')
    const saved = await downloading
    assert.equal(saved.suggestedFilename(), 'alien-reading.svg')
    assert(fs.readFileSync(await saved.path(), 'utf8') === svg, 'The download should match Static SVG exactly')
    await p.click('#copySnippet')
    assert.equal(await p.textContent('#copyResult'), 'Copied')
    assert(await p.evaluate(() => window.lastCopy === document.querySelector('#snippet').value))
    await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
    await format('html')
    await p.click('#copySnippet')
    assert.match(await p.textContent('#copyResult'), /selected/)
    assert(await p.evaluate(() => {
      const area = document.getElementById('snippet')
      return area === document.activeElement && area.selectionStart === 0 && area.selectionEnd === area.value.length
    }))
    await p.check('#cfgDecorative')
    assert(await p.isDisabled('#cfgLabel'))
    assert.equal(await preview.getAttribute('aria-hidden'), 'true')
    assert.equal(await preview.getAttribute('aria-label'), null)
    await format('svg')
    assert((await code()).includes('aria-hidden="true"'))
    assert(!(await code()).includes('Processing'))

    for (const width of [320,390,540,768,800,1024,1156]) {
      await p.setViewportSize({ width, height: 820 })
      const clipped = await p.evaluate(() => {
        const nodes = document.querySelectorAll('nav button,#configure button,#configure select,#configure .swatch')
        return [...nodes].filter(e => {
          const r = e.getBoundingClientRect()
          return r.left < 0 || r.right > innerWidth || e.scrollWidth > e.clientWidth + 1
        }).map(e => e.id || e.textContent)
      })
      assert.deepEqual(clipped, [], 'Clipped controls at ' + width)
    }

    await mode('live')
    assert.equal(await preview.count(), 0)
    assert.equal(await p.locator('#stage svg[role=img]').count(), 6)
    await mode('configure')
    assert.equal(await preview.count(), 1)
    assert.equal(await p.inputValue('#cfgAction'), 'Reading')
    assert.equal(await p.locator('#stage svg[role=img]').count(), 0)
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.reload()
    assert.equal(await p.textContent('#previewToggle'), 'Play')
    assert.doesNotMatch(await code(), /actor\.pause/, 'Device preferences must not force pause on other devices')
    const still = await preview.innerHTML()
    await p.clock.runFor(400)
    assert(still === await preview.innerHTML())
    await p.click('#previewToggle')
    await p.clock.runFor(400)
    assert(still !== await preview.innerHTML(), 'Explicit play should opt in to motion')
    assert.deepEqual(errors, [])
    console.log('Configure verified for all 300 poses, controls, exports, clipboard fallback and reduced motion', url)
  } finally { await browser.close() }
}
check().catch(e => { console.error(e); process.exitCode = 1 })
