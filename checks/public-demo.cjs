// Exercise public links and copyable CDN snippets without sending requests.
// The release process checks that both published URLs serve the tagged bytes.
'use strict'
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join, resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')
const { version, name } = require('../package.json')
const root = resolve(__dirname, '..')
const license = readFileSync(join(root, 'LICENSE'), 'utf8').trim()
const repository = 'https://github.com/Artsen/middle-management'
const scriptRoot = 'https://cdn.jsdelivr.net/'
const demo = pathToFileURL(resolve(process.argv[2] || join(root, 'index.html'))).href

async function check() {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH})
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    const consumer = await browser.newPage({ reducedMotion: 'reduce' })
    const issues = []
    for (const p of [page, consumer]) {
      p.setDefaultTimeout(8000)
      p.on('pageerror', e => issues.push(e.message))
    }
    await page.route(/^https?:/, route => {
      issues.push('Unexpected request from playground ' + route.request().url())
      return route.abort()
    })
    await page.goto(demo)
    assert.equal(await page.textContent('#license'), license)
    const projectLinks = await page.locator('.projectLinks a').evaluateAll(nodes => nodes.map(a=>a.href))
    assert.deepEqual(projectLinks, [repository+'/blob/main/docs/api.md',repository])
    assert((await page.textContent('footer')).includes('v'+version))
    const demoKeys = ['ai','upload','search','404']
    const urls = await page.locator('[data-demo]').evaluateAll(nodes => nodes.map(b=>b.dataset.demo))
    assert.deepEqual(urls,demoKeys)
    const widths = [320,360,390,540,768,812,1024,1400]
    async function checkWidths() {
      for (const width of widths) {
        await page.setViewportSize({width,height:840})
        const failures = await page.evaluate(() => {
          const nodes = document.querySelectorAll('header,h1,header a,footer,#examples button,#scriptChoice button,#installHelp')
          return [...nodes].filter(e => {
            const rect = e.getBoundingClientRect()
            return rect.width && (rect.left < -.5 || rect.right > innerWidth+.5 || e.scrollWidth > e.clientWidth+1)
          }).map(e=>e.id || e.textContent)
        })
        assert.deepEqual(failures, [], 'Clipped controls at '+width)
      }
    }
    await checkWidths()
    for (const k of demoKeys) {
      await page.click('[data-demo="'+k+'"]')
      assert.equal(await page.inputValue('#preset'), k)
      assert.equal(await page.textContent('#phase'), k==='upload'?'stalled':'running')
      assert.equal(await page.getAttribute('[data-mode="events"]','aria-pressed'),'true')
      if (k==='upload') {
        assert.equal(await page.textContent('#percent'),'64%')
        await page.click('#stall')
        assert.equal(await page.textContent('#phase'),'running')
      }
      await page.click('#succeed')
      assert.equal(await page.textContent('#phase'),'succeeded')
      await page.click('[data-mode="live"]')
    }
    await page.selectOption('[data-kind="alien"] select','Reading')
    const flip = page.locator('[data-kind="alien"] .flip')
    await flip.click()
    await page.click('#useInApp')
    assert.equal(await page.inputValue('#cfgCharacter'),'alien')
    assert.equal(await page.inputValue('#cfgAction'),'Reading')
    assert.equal(await page.inputValue('#cfgFacing'),await page.evaluate(()=>MiddleManagement.defaultFacing.alien==='left'?'right':'left'))
    assert((await page.inputValue('#snippet')).includes("from '"+name+"/alien'"))
    await page.click('[data-format="svg"]')
    assert((await page.inputValue('#snippet')).endsWith('</svg>\n<!--\n'+license+'\n-->'))
    await page.click('[data-format="html"]')
    assert.equal(await page.getAttribute('#installHelp','href'),repository+'/releases/download/v'+version+'/characters-v8.1.zip')
    assert((await page.inputValue('#snippet')).includes('src="./alien.js"'))
    let code, url, script
    const requests=[]
    await consumer.route('**/*',route=>{
      const target=route.request().url()
      if (target==='https://demo.invalid/') return route.fulfill({body:code,contentType:'text/html'})
      if (target===url) {
        requests.push(target)
        return route.fulfill({path:script,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}})
      }
      issues.push('Unexpected request from snippet '+target)
      return route.abort()
    })
    for (const source of ['github','npm']) {
      await page.click('[data-source="'+source+'"]')
      await checkWidths()
      const label=source==='github'?'GitHub release':'npm'
      assert.equal(await page.textContent('#sourceHint'),'jsDelivr · '+label+' v'+version)
      const base=scriptRoot+(source==='github'?'gh/Artsen/middle-management@v':'npm/'+name+'@')+version
      for (const kind of await page.evaluate(()=>MiddleManagement.characters)) {
        await page.selectOption('#cfgCharacter',kind)
        url=base+'/characters/'+kind+'.js'
        script=join(root,'characters',kind+'.js')
        code=await page.inputValue('#snippet')
        assert(code.includes('src="'+url+'"'))
        await consumer.goto('https://demo.invalid/')
        assert.equal(requests.at(-1),url)
        const drawing=await consumer.locator('#status-actor > svg').innerHTML()
        assert(drawing===await page.locator('#previewActor > svg').innerHTML(),kind+' '+source+' mismatched drawing')
      }
    }
    assert.equal(requests.length,12)
    await page.click('[data-source="local"]')
    assert((await page.inputValue('#snippet')).includes('src="./alien.js"'))
    for (const key of demoKeys) {
      await page.goto(demo+'#demo-'+key)
      await page.reload()
      assert.equal(await page.inputValue('#preset'),key)
      assert.equal(await page.textContent('#phase'),key==='upload'?'stalled':'running')
    }
    assert.deepEqual(issues,[])
    console.log('Four event demos, Live to Configure, MIT text and 12 pinned CDN snippets passed using local fixtures.')
  }finally{ await browser.close() }
}
check().catch(e=>{ console.error(e); process.exitCode=1 })
