// Local SVG badges. Keep project metadata off third-party badge servers.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const M = require('../index.cjs')
const pkg = require('../package.json')
const dir = path.join(__dirname, '../docs/badges')
fs.mkdirSync(dir, {recursive: true})
function badge(id, label, value, a, b) {
  const width = a + b
  const content = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${label} ${value}">
  <title>${label} ${value}</title>
  <clipPath id="r"><rect width="${width}" height="20" rx="4"/></clipPath>
  <g clip-path="url(#r)"><path fill="#30343a" d="M0 0h${a}v20H0z"/><path fill="#116257" d="M${a} 0h${b}v20H${a}z"/></g>
  <g fill="#fff" font-family="DejaVu Sans,Verdana,sans-serif" font-size="11" text-anchor="middle">
    <text x="${a/2}" y="14">${label}</text><text x="${a+b/2}" y="14">${value}</text>
  </g>
</svg>\n`
  const file = path.join(dir, id + '.svg')
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(file, 'utf8') !== content) throw Error('Regenerate ' + file)
  } else fs.writeFileSync(file, content)
}
badge('version', 'version', 'v' + pkg.version, 57, 53)
badge('loops', 'SVG loops', Object.values(M.states).flat().length, 70, 32)
badge('types', 'TypeScript', pkg.types ? 'included' : 'none', 76, 62)
badge('deps', 'runtime deps', Object.keys(pkg.dependencies || {}).length, 89, 26)
badge('license', 'license', pkg.license, 51, 36)
