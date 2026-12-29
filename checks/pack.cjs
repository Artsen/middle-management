// Install only the tarball, from disk, in a new project with no postinstall hooks.
'use strict'
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { mkdtempSync, readFileSync, writeFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const path = require('node:path')
const npm = (...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {encoding:'utf8'})
const dir = mkdtempSync(path.join(tmpdir(), 'middle-management-'))
try {
  const [pkg] = JSON.parse(npm('pack','--json','--ignore-scripts','--pack-destination',dir))
  const files = pkg.files.map(f => f.path)
  for (const name of ['index.mjs','index.cjs','middle.js','index.d.ts','package.json']) assert(files.includes(name))
  const characters = ['boss','robot','octo','ghost','skeleton','alien']
  const adapters = ['react','vue','element']
  const allowed = ['index.mjs','index.cjs','middle.js','index.d.ts','package.json','README.md','LICENSE','NOTICE.md']
  for(const k of characters) for(const ext of ['js','cjs','mjs','d.ts']) allowed.push('characters/'+k+'.'+ext)
  for(const file of ['controller',...adapters,...adapters.map(n=>n+'-factory')]){
    for(const ext of ['mjs','d.ts']) allowed.push('bindings/'+file+'.'+ext)
  }
  assert.deepEqual(files.sort(),allowed.sort(), 'Check all distributable files')
  writeFileSync(path.join(dir,'package.json'), '{"private":true}')
  npm('install','--no-audit','--no-fund','--ignore-scripts','--offline','--prefix',dir,path.join(dir,pkg.filename))
  const installed = file => readFileSync(path.join(dir, 'node_modules', 'middle-management', file), 'utf8')
  const metadata = JSON.parse(installed('package.json'))
  assert.equal(metadata.name, 'middle-management')
  assert.equal(metadata.version, pkg.version)
  assert.equal(metadata.license, 'MIT')
  assert(!metadata.private)
  assert.equal(metadata.publishConfig.access, 'public')
  assert.equal(metadata.publishConfig.registry, 'https://registry.npmjs.org/')
  assert.equal(metadata.jsdelivr, './middle.js')
  assert.equal(metadata.unpkg, './middle.js')
  const license = installed('LICENSE').trim()
  assert.match(license, /^MIT License\s+Copyright .*John Crafts/)
  for (const file of ['middle.js', ...files.filter(name=>/^characters\/.*\.[cm]?js$/.test(name))]) {
    assert(installed(file).startsWith('/*!\n' + license + '\n*/'), file + ' must include the MIT notice')
  }
  const run = (format, load) => execFileSync(process.execPath,['--input-type='+format,'-e',load+
    `
    if(Object.keys(api.presets).length!==14) throw Error('Missing task presets')
    if(!api.frameSVG('alien','Reading',2).includes('third-eye')) throw Error('Bad runtime')
    if(Object.keys(api.actions).length!==50) throw Error('Missing actions')
    for(const kind of api.characters) {
      for(const action of Object.keys(api.actions)) {
        if(!api.frameSVG(kind,action,.75).includes('<path ')) throw Error(kind+' missing '+action)
      }
    }`],{cwd:dir})
  run('module', "import api from 'middle-management'")
  run('commonjs', "const api = require('middle-management')")
  // No React or Vue in this clean install. Only their opt-in paths may
  // reference peers. Each subpath must also resolve outside this checkout.
  const spec = 'middle-management'
  run('module', `
    import api from '${spec}'
    import { defineStatusActor } from '${spec}/element'
    if(defineStatusActor() !== undefined) throw Error('Not SSR-safe')
    for(const k of api.characters){
      const mod = await import('${spec}/'+k)
      if(String(mod.characters)!==k || mod.frameSVG(k,'Typing',1)!==api.frameSVG(k,'Typing',1)) throw Error(k)
    }
    for(const name of ['element','react','vue']){
      import.meta.resolve('${spec}/'+name)
      import.meta.resolve('${spec}/'+name+'/factory')
    }
    if(globalThis.MiddleManagement!==api) throw Error('A character replaced the full runtime')
  `)
  run('commonjs', `
    const api=require('${spec}')
    for(const k of api.characters){
      const mod = require('${spec}/'+k)
      if(String(mod.characters)!==k || mod.frameSVG(k,'Fixing',1)!==api.frameSVG(k,'Fixing',1)) throw Error(k)
      require.resolve('${spec}/characters/'+k+'.js')
    }
    for(const name of ['react','vue']){
      if(require('fs').existsSync('./node_modules/'+name)) throw Error('Unexpected runtime dependency '+name)
    }
  `)
  console.log('Clean install passed.', pkg.filename, pkg.size, 'bytes.', files.length, 'files')
} finally {
  rmSync(dir, {recursive:true,force:true})
}
