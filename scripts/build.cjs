// Preserve the source player as the canonical demo. Inline the runtime in local copies.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { gzipSync } = require('node:zlib')
const base = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(base, name), 'utf8')
const out = path.join(base, 'dist')
fs.mkdirSync(out, { recursive: true })
const source = read('middle.js')
assert(!/<\/script\b/i.test(source), 'Cannot inline a script containing an HTML end tag')
for (const [file, output] of [['index.html', 'middle-management.html'], ['examples/request.html', 'request.html']]) {
  const html = read(file)
  const tag = /<script src="(?:\.\.\/)?middle\.js"><\/script>/g
  assert.equal(html.match(tag)?.length, 1)
  const result = html.replace(tag, () => '<script>\n' + source + '\n</script>')
  fs.writeFileSync(path.join(out, output), result)
  console.log('Wrote dist/' + output)
}
console.log('Runtime bytes', Buffer.byteLength(source), 'gzip', gzipSync(source).length)
