// Use the exact strings shown in Configure as inputs to small consumer apps.
import assert from 'node:assert/strict'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {parse, compileScript} from 'vue/compiler-sfc'
import {chromium} from 'playwright'

const dir = fileURLToPath(new URL('../', import.meta.url))
const file = pathToFileURL(path.join(dir,'dist/middle-management.html'))
const label = 'A & B "</script><script>throw 1</script>"'
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const errors = []
const open = async () => {
  const p = await browser.newPage({ reducedMotion:'reduce' })
  p.on('pageerror', e => errors.push(e.message))
  p.on('request', r => { if (r.url().startsWith('http')) errors.push(r.url()) })
  return p
}
async function compile(contents) {
  const result = await build({
    stdin: { contents, resolveDir:dir, loader:'jsx' },
    bundle:true, platform:'browser', format:'iife', jsx:'automatic',
    define:{ 'process.env.NODE_ENV':'"production"' },
    write:false, metafile:true
  })
  const inputs = Object.keys(result.metafile.inputs)
  assert(inputs.some(n=>n.endsWith('characters/ghost.mjs')))
  assert(!inputs.some(n=>n.endsWith('middle.js')), 'Unexpected full runtime')
  return result.outputFiles[0].text
}

try {
  const source = await open()
  await source.goto(file.href+'#configure')
  await source.selectOption('#cfgCharacter','ghost')
  await source.selectOption('#cfgAction','Cleaning')
  await source.selectOption('#cfgFacing','left')
  await source.fill('#cfgLabel',label)
  await source.fill('#cfgStroke','#fffacd')
  await source.fill('#cfgFill','#031c38')
  const size = Number(await source.inputValue('#cfgSize'))
  const sample = await source.locator('#previewActor svg').innerHTML()
  const formats = await source.locator('[data-format]').evaluateAll(nodes=>nodes.map(n=>n.dataset.format))
  for(const format of formats){
    await source.click('[data-format="'+format+'"]')
    const code = await source.inputValue('#snippet')
    const page = await open()
    try {
      let js, host='<div id="status-actor"></div>'
      if(format==='js') js=code
      else if(format==='element'){
        const parts=code.split('<script type="module">')
        host=parts[0]
        js=parts[1].split('</script>')[0]
      }else if(format==='react'){
        js=code+"\nimport {createRoot} from 'react-dom/client'\ncreateRoot(document.getElementById('status-actor')).render(<Indicator/>)"
      }else if(format==='vue'){
        const result=parse(code)
        assert.deepEqual(result.errors,[])
        js=compileScript(result.descriptor,{ id:'v8',inlineTemplate:true,genDefaultAs:'Demo' }).content+
           "\nimport {createApp} from 'vue'\ncreateApp(Demo).mount('#status-actor')"
      }else if(format==='svg')host=code
      else if(format==='html'){
        // Model a local folder with the downloaded single-character script.
        assert.match(code,/src="(?:\.\/)?ghost\.js"/)
        await page.route('https://demo.invalid/**', route => route.request().url().endsWith('/ghost.js')?
          route.fulfill({path:path.join(dir,'characters/ghost.js'),contentType:'text/javascript'}):
          route.fulfill({body:code,contentType:'text/html'}))
        await page.goto('https://demo.invalid/')
      }else throw Error('Unknown export '+format)
      if(format!=='html')await page.setContent(host)
      if(js)await page.addScriptTag({content:await compile(js)})
      const svg=page.locator('svg[role=img]')
      await svg.waitFor({state:'visible',timeout:6000})
      assert.equal(await svg.getAttribute('aria-label'),label,format+' label')
      assert.equal((await svg.boundingBox()).width,size,format+' width')
      assert(await svg.innerHTML()===sample,format+' should match the preview at rest')
      console.log(format, 'matched the configured pose, facing, colors, label and size')
    }finally{await page.close()}
  }
  assert.deepEqual(errors.filter(e=>!e.startsWith('https://demo.invalid/')),[])
}finally{await browser.close()}
