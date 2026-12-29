// Regenerate the README animation, action sheets and browser screenshots.
// Local inputs only. Install Chromium with Playwright or set CHROMIUM_PATH.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { strict: assert } = require('node:assert')
const sharp = require('sharp')
const { chromium } = require('playwright')
require('../middle.js')
const M = globalThis.MiddleManagement
const actors = M.characters
const actions = Object.keys(M.actions)
const signatures = ['Orders', 'Typing', 'Experiment', 'Listening', 'Writing', 'Reading']
const directory = path.join(__dirname, '../docs/images')
fs.mkdirSync(directory, { recursive: true })
const out = name => path.join(directory, name)
const png = { palette: true, colours: 128, dither: 0, compressionLevel: 9 }
const canvas = (w, h, content) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="white"
      stroke-linecap="round" stroke-linejoin="round">
     <rect width="100%" height="100%"/>${content}</svg>`)
function actor(svg, x, y, size) {
  // Scope Octo's internal clip path when multiple frames share a document.
  const body = svg.replace(/^<svg[^>]*>/, '').slice(0, -6)
    .replaceAll('mm-octo-cap', `mm-octo-cap-${x}-${y}`)
  return `<g transform="translate(${x} ${y}) scale(${size / 352})">${body}</g>`
}

// Start at work so a still first frame also introduces all six silhouettes.
// Stagger the reactions across the cast before returning to the opening loop.
async function banner(fileName, workActions, resultActions) {
  const fps = 20, seconds = 6, n = fps * seconds
  const cell = 176, width = cell * actors.length + 24, pageHeight = cell + 24
  const raw = { width, pageHeight, height: pageHeight * n, channels: 3 }
  const stack = Buffer.alloc(raw.width * raw.height * raw.channels)
  for (let i = 0; i < n; i++) {
    const time = i / fps
    const row = actors.map((k, j) => {
      const t = workActions ? (k === 'skeleton' ? 6 : 8) * i / n + 0.23 :
        ([6, 6, 8, 8, 6, 8][j] * i / n) + [0.2, 3.4, 1.8, 0.4, 0.2, 1][j]
      const phase = time - 1.7 - j * 0.14
      const work = workActions?.[j] ?? signatures[j]
      const result = resultActions?.[j] ?? 'Approved'
      let frame
      if (phase < 0) frame = M.frameSVG(k, work, t, 3.4 + time)
      else if (phase < 1) frame = M.transitionSVG(k, work, result, phase, t)
      else if (phase < 2) frame = M.frameSVG(k, result, t)
      else if (phase < 3) frame = M.transitionSVG(k, result, work, phase - 2, t)
      else frame = M.frameSVG(k, work, t, time - 2.6)
      return actor(frame, 12 + j * cell, 12, cell)
    }).join('')
    const buf = await sharp(canvas(width, pageHeight, row)).removeAlpha().raw().toBuffer()
    assert.equal(buf.length, stack.length / n)
    buf.copy(stack, i * buf.length)
  }
  const file = out(fileName)
  await sharp(stack, { raw })
    .gif({ loop: 0, delay: Array(n).fill(1000 / fps), colours: 16, dither: 0, effort: 7, interFrameMaxError: 3 })
    .toFile(file)
  const meta = await sharp(file, { animated: true }).metadata()
  assert.equal(meta.pageHeight, pageHeight)
  assert.equal(meta.delay.reduce((a, b) => a + b, 0), 1000 * seconds)
  console.log(path.basename(file), meta.pages, 'frames,', fs.statSync(file).size, 'bytes')
}

async function sheets() {
  const side = 182, cell = 210, row = 218
  const w = side + cell * actors.length + 24
  function label(x, y, text, anchor = 'middle') {
    return `<text x="${x}" y="${y}" text-anchor="${anchor}"
        font-family="DejaVu Sans, Arial, sans-serif" font-weight="bold"
        font-size="24" fill="#161614">${text}</text>`
  }
  const facing = ['left', 'right'].map((direction, i) => {
    const y = 10 + row * i
    const pics = actors.map((k, j) => actor(
      M.frameSVG(k, 'Orders', .76, .76, { facing: direction }),
      side + j * cell, y + 4, cell
    )).join('')
    return label(40, y + row / 2 + 9, i ? 'Right' : 'Left', 'start') + pics
  }).join('')
  await sharp(canvas(w, row * 2 + 20, facing)).png(png).toFile(out('facing.png'))
  // Preserve the first four sheets and give the longer new names more room.
  const ends = [7, 14, 19, 24, 30, 35, 40, 45, 50]
  assert.equal(actions.length, ends.at(-1), 'Assign every action to a gallery sheet')
  for (const [page, end] of ends.entries()) {
    const list = actions.slice(ends[page - 1] ?? 0, end)
    const margin = page < 4 ? side : 222
    const width = w + margin - side
    const h = 82 + list.length * row + 18
    const header = actors.map((k, i) =>
      label(margin + cell * (i + 0.5), 50, k[0].toUpperCase() + k.slice(1))).join('')
    const content = list.map((name, i) => {
      const y = 82 + row * i
      const rule = `<path d="M26 ${y}H${width - 26}" stroke="${i ? '#e1e1dc' : '#181816'}" stroke-width="2"/>`
      const pics = actors.map((k, j) => {
        const time = {
          Orders: .76, Typing: 3.48, Reading: 1.02, Experiment: 1.84, Error: 1.3,
          Searching: k === 'boss' ? 2.14 : .43, Sleeping: .88, Waking: 1.6,
          Worried: .66, Panicking: .75, Relieved: 1.06, Crying: k === 'robot' ? .49 : 1.23,
          Confused: 1.1, Celebrating: .77, Facepalm: 1.8,
          Scanning: 1.06, Digging: 1.47, Building: .83, Fixing: 1.14,
          Calculating: 1.32, Sorting: .73, Painting: 1.19, Packing: 1.59,
          Delivering: .32, Inspecting: .84, Cleaning: 1.47,
          Suspicious: 1.26, Surprised: 1.04, Frustrated: .78, Embarrassed: 1.23,
          Amazed: .92, Bored: 1.36, Drinking: 1.28, Pacing: .31, Peeking: 1.01,
          Hiding: .91, Dancing: .39, Meditating: 1.89, Dizzy: .96,
          Shrugging: .86, Waving: .82
        }[name] ?? .22
        return actor(M.frameSVG(k, name, time), margin + j * cell, y + 4, cell)
      }).join('')
      return rule + label(26, y + row / 2 + 9, name, 'start') + pics
    }).join('')
    await sharp(canvas(width, h, header + content)).png(png).toFile(out(`actions-${page + 1}.png`))
  }
}

async function screenshots() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-gpu'] })
  try {
    const page = await browser.newPage({
      viewport: { width: 1156, height: 992 }, reducedMotion: 'reduce'
    })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('request', r => { if (!r.url().startsWith('file:')) errors.push(r.url()) })
    await page.goto(pathToFileURL(path.join(__dirname, '../index.html')).href)
    const mode = id => page.click(`[data-mode="${id}"]`)
    const pick = async name => {
      const action = page.locator('#bank').getByText(name, { exact: true })
      if (!await action.isVisible()) await page.click('#categories [data-category="all"]')
      await action.click()
    }
    async function snap(name, frame) {
      if (frame !== undefined) {
        await page.locator('#frame').evaluate((bar, n) => {
          bar.value = n
          bar.dispatchEvent(new Event('input', { bubbles: true }))
        }, frame)
      }
      await page.mouse.move(0, 0)
      const image = await page.locator('main').screenshot({ animations: 'disabled' })
      await sharp(image).png(png).toFile(out(name + '.png'))
    }
    for (const [i, k] of actors.entries()) {
      await page.selectOption(`[data-kind="${k}"] select`, signatures[i])
    }
    await snap('live')
    await page.setViewportSize({ width: 390, height: 844 })
    await snap('mobile')
    await page.setViewportSize({ width: 1156, height: 982 })
    for (const tour of ['v7', 'v6']) {
      await page.goto(pathToFileURL(path.join(__dirname, '../index.html')).href + '#' + tour)
      await page.reload()
      await snap('new-in-' + tour, 145)
    }
    await mode('compare')
    await pick('Typing')
    await snap('compare', 198)
    await mode('solo')
    await page.selectOption('.character', 'alien')
    await pick('Reading')
    await snap('close-up', 114)
    await mode('swap')
    await snap('role-swap', 162)
    await page.selectOption('[aria-label="Left character"]', 'skeleton')
    await page.selectOption('[aria-label="Left action"]', 'Facepalm')
    await page.selectOption('[aria-label="Right character"]', 'alien')
    await page.selectOption('[aria-label="Right action"]', 'Sleeping')
    await snap('pair', 154)
    await mode('tour')
    await page.selectOption('#lineup', 'classic')
    await pick('Experiment')
    await snap('play-all', 110)
    await mode('configure')
    await snap('configure')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.selectOption('#cfgCharacter', 'ghost')
    await page.selectOption('#cfgAction', 'Scanning')
    await page.click('[data-theme="light"]')
    await page.click('[data-format="react"]')
    await snap('configure-mobile')
    await page.setViewportSize({ width: 1156, height: 982 })
    // Advance the simulated request to its drafting stage without sleeping.
    await page.clock.install()
    await page.goto(pathToFileURL(path.join(__dirname, '../examples/request.html')).href)
    await page.click('#run')
    await page.clock.runFor(6000)
    assert.equal(await page.locator('#robot + figcaption span').textContent(), 'Typing')
    await snap('request')
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 60000))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(pathToFileURL(path.join(__dirname, '../index.html')).href + '#events')
    await page.click('#begin')
    const advance = async n => {
      for (let i = 0; i < n; i++) await page.clock.fastForward(100)
    }
    await advance(62)
    await snap('events')
    await mode('sequence')
    await page.selectOption('#loops', '2')
    await page.click('#runSequence')
    await advance(56)
    await snap('sequence')
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

async function run() {
  if (process.argv.includes('--player')) return screenshots()
  if (process.argv.includes('--sheets')) return sheets()
  await sheets()
  await screenshots()
  await banner('cast.gif')
  await banner('personality.gif', actors.map(() => 'Searching'), actors.map(() => 'Celebrating'))
  await banner('workshop.gif',
    ['Building', 'Sorting', 'Drinking', 'Painting', 'Digging', 'Scanning'],
    ['Amazed', 'Dizzy', 'Dancing', 'Surprised', 'Frustrated', 'Waving'])
}
run().catch(error => { console.error(error); process.exitCode = 1 })
