// CHROMIUM_PATH can point at a local browser instead of the Playwright download.
'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => {
      if (!request.url().startsWith('file:')) errors.push(request.url())
    })
    page.setDefaultTimeout(5000)
    const url = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../examples/request.html')))
    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await page.goto(url.href)
    const run = page.locator('#run')
    const motion = page.locator('#motion')
    const outcome = page.locator('#outcome')
    const status = page.getByRole('status')
    const advance = ms => page.clock.runFor(ms)
    async function scene(boss, robot, stage) {
      assert.deepEqual(await page.locator('figcaption span').allTextContents(), [boss, robot])
      assert.deepEqual(await page.locator('[aria-current="step"]').allTextContents(), stage ? [stage] : [])
      assert.equal(await page.locator('#boss svg').getAttribute('aria-label'), 'boss ' + boss)
      assert.equal(await page.locator('#robot svg').getAttribute('aria-label'), 'robot ' + robot)
    }
    await scene('Idle', 'Idle')
    assert.equal(await motion.textContent(), 'Play animation')
    await run.focus()
    await page.keyboard.press('Enter')
    assert(await outcome.isDisabled())
    await scene('Orders', 'Listening', 'Request')
    const art = page.locator('.actors')
    const still = await art.innerHTML()
    await advance(1250)
    assert.equal(await art.innerHTML(), still)
    await advance(750)
    await scene('Waiting', 'Reading', 'Research')
    await advance(2200)
    await scene('Watch', 'Typing', 'Generate')
    await advance(4600)
    await scene('Reading', 'Talking', 'Review')
    await advance(2000)
    await scene('Approved', 'Approved', 'Review')
    assert.match(await status.textContent(), /Friday/)
    assert(await outcome.isEnabled())

    await outcome.selectOption('declined')
    await run.click()
    await advance(10800)
    await scene('Rejected', 'Writing', 'Review')
    assert.match(await status.textContent(), /Rejected/)

    // Interrupt generation. Reuse the same actors, then move past every
    // outstanding deadline to ensure the canceled run cannot take over.
    await run.click()
    await advance(5100)
    await run.click()
    await scene('Idle', 'Idle')
    assert.match(await status.textContent(), /canceled/)
    await outcome.selectOption('error')
    await run.click()
    await advance(12000)
    await scene('Rejected', 'Error', 'Generate')
    assert.match(await status.textContent(), /timed out/)

    await motion.click()
    const initial = await art.innerHTML()
    await advance(250)
    assert.notEqual(await art.innerHTML(), initial)
    await run.click()
    await advance(140)
    await run.click()
    await advance(1200)
    await scene('Idle', 'Idle')
    await motion.click()
    assert.equal(await motion.textContent(), 'Play animation')
    for (const width of [320, 390, 540, 680, 1152]) {
      await page.setViewportSize({ width, height: 640 })
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    assert.deepEqual(errors, [])
    console.log('Offline request demo passed all three outcomes, cancellation, reduced motion and viewport checks.')
  } finally {
    await browser.close()
  }
}
check().catch(error => { console.error(error); process.exitCode = 1 })
