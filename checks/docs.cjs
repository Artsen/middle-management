'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')
const M = require('../index.cjs')
const root = path.join(__dirname, '..')
const list = dir => fs.readdirSync(path.join(root, dir)).map(name => path.join(dir, name))
const docs = [...list('.'), ...list('docs'), ...list('.github')].filter(name => name.endsWith('.md'))
const read = file => fs.readFileSync(file, 'utf8')
let links = 0
for (const doc of docs) {
  const file = path.join(root, doc)
  for (const [, url] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(url)) continue
    const [relative, anchor] = url.split('#')
    const target = relative ? path.resolve(path.dirname(file),relative) : file
    assert(target.startsWith(root + path.sep) && fs.existsSync(target), doc + ' → ' + url)
    if (anchor) {
      const headings = [...read(target).matchAll(/^#+ (.+)$/gm)].map(m =>
        m[1].toLowerCase().replace(/[^a-z0-9 -]/g,'').replaceAll(' ','-'))
      assert(headings.includes(anchor), doc + ' → missing heading ' + anchor)
    }
    links++
  }
}
// A new action needs a documented purpose and a cue sequence.
const catalogue = read(path.join(root, 'README.md')).split('| Playground group | Actions |')[1].split('\n\n')[0]
const names = catalogue.trim().split('\n').slice(1).flatMap(row => row.split('|')[2].trim().split(', '))
assert.deepEqual(names, Object.keys(M.actions), 'README action groups')
const api = read(path.join(root, 'docs/api.md'))
for (const [name, beats] of Object.entries(M.actions)) {
  assert(api.includes('| ' + name + ' | ' + beats.join(' → ') + ' |'), 'Missing API cues for ' + name)
}
const svgs = dir => list(dir).filter(file => file.endsWith('.svg'))
assert.equal(svgs('idle').length, M.characters.length)
const sheets = svgs('strips')
assert.equal(sheets.length, Object.keys(M.actions).length)
const gallery = read(path.join(root, 'docs/gallery.md'))
const images = list('docs/images')
assert.equal(images.length, 25)
for (const file of [...sheets, ...images]) {
  if (!file.endsWith('.gif')) assert(gallery.includes(path.basename(file)), file)
}
async function checkImages() {
  for (const file of images) {
    const info = await sharp(path.join(root,file), {animated: true}).metadata()
    assert(info.width > 240 && info.height >= 200, file)
    if (file.endsWith('.gif')) assert.equal(info.pages, 120)
  }
  console.log(links, 'local links,', sheets.length, 'strips and', images.length, 'gallery assets passed.')
}
checkImages().catch(e => {console.error(e); process.exitCode = 1})
