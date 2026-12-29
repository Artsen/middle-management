// Install only the tarball, from disk, in a new project with no postinstall hooks.
'use strict'
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const path = require('node:path')
const npm = (...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {encoding:'utf8'})
const dir = mkdtempSync(path.join(tmpdir(), 'middle-management-'))
try {
  const [pkg] = JSON.parse(npm('pack','--json','--ignore-scripts','--pack-destination',dir))
  const files = pkg.files.map(f => f.path)
  for (const name of ['index.mjs','index.cjs','middle.js','index.d.ts','package.json']) assert(files.includes(name))
  assert(!files.some(f => f.includes('/') || f.startsWith('.')), 'Unexpected package file')
  writeFileSync(path.join(dir,'package.json'), '{"private":true}')
  npm('install','--no-audit','--no-fund','--ignore-scripts','--offline','--prefix',dir,path.join(dir,pkg.filename))
  const run = (format, load) => execFileSync(process.execPath,['--input-type='+format,'-e',load+
    "\nif(Object.keys(api.presets).length!==14) throw Error('Missing task presets')\nif(!api.frameSVG('alien','Reading',2).includes('third-eye')) throw Error('Bad runtime')"],{cwd:dir})
  run('module', "import api from '@artsen/middle-management'")
  run('commonjs', "const api = require('@artsen/middle-management')")
  console.log('Clean install passed.', pkg.filename, pkg.size, 'bytes.', files)
} finally {
  rmSync(dir, {recursive:true,force:true})
}
