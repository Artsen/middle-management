// Build self-contained single-character runtimes from middle.js. This is a
// build-time linker only. No parser, registry or lazy import ships at runtime.
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')

const root = path.resolve(__dirname, '..')
const output = path.join(root, 'characters')
const checking = process.argv.includes('--check')
const src = fs.readFileSync(path.join(root, 'middle.js'), 'utf8')
// All three runtime formats also ship independently of the package folder.
// Keep the complete permission notice in each file, including CDN scripts.
const license = '/*!\n' + fs.readFileSync(path.join(root, 'LICENSE'), 'utf8').trim() + '\n*/\n'
assert(src.startsWith(license), 'Keep the MIT notice at the top of middle.js in sync with LICENSE.')
const types = fs.readFileSync(path.join(root, 'index.d.ts'), 'utf8')
const options = {allowJs: true, noLib: true, target: ts.ScriptTarget.ESNext}
const file = ts.createSourceFile('middle.js', src, options.target, true)
const program = ts.createProgram(['middle.js'], options, {
  ...ts.createCompilerHost(options), getSourceFile: name => name === file.fileName ? file : undefined
})
assert.equal(program.getSyntacticDiagnostics().length, 0, 'Invalid source')
const checker = program.getTypeChecker()
const body = file.statements[0].expression.right.expression.expression.body
const statements = body.statements
const api = statements.at(-1)
assert(ts.isReturnStatement(api) && ts.isObjectLiteralExpression(api.expression), 'Expected runtime API')
const exportsList = api.expression.properties.map(p => p.name.text).join(', ')

// Bake only the *finished* shared laptop lid into the Boss. Keeping its
// original initializer would drag the Robot's whole typing sheet with it.
const {characters, lid} = vm.runInNewContext(src.slice(0, api.getStart()) + 'return {characters, lid: typingCels.lid}})()')
assert.equal(characters.length, 6)
assert(lid.includes('<path'))

// The first six sheets belong to the Boss. The other ten belong to the
// Robot. A handful of props and marks are shared. Preserve the source
// indices so the drawing instructions are the same in every distribution.
const accents = [22, 23, 24]
const extras = {
  boss: {7:[15,...accents], 8:[19,20], 10:[9,10,13], 11:[5,6,10,13],
    12:[5,6,8,17], 13:[8,12,21,22,23,24], 15:[19,20,21,22]},
  alien: {7:accents}, octo: {7:accents}
}
function selectArt(kind, init) {
  const sheets = JSON.parse(init.getText())
  assert.equal(sheets.length, 16)
  return JSON.stringify(sheets.map((sheet, i) => {
    if (i < 6 ? kind === 'boss' : kind === 'robot') return sheet
    const ids = extras[kind]?.[i]
    return ids ? sheet.split('Z').map((d,j) => ids.includes(j) ? d : '').join('Z') : ''
  }))
}

// Each selected registration leads to its drawing functions and their
// shared helpers. Follow *symbols*, not spellings, so that a local variable
// such as "art" in the Ghost's book cannot pull in the model sheets.
function link(kind) {
  const keep = new Set()
  const edits = new Map()
  function retain(stmt) {
    if (keep.has(stmt)) return
    keep.add(stmt)
    visit(stmt)
  }
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.parent.parent.parent === body) {
      const init = node.initializer, key = node.name.text
      if (key === 'art') return edits.set(init, selectArt(kind, init))
      if (key === 'typingCels' && kind === 'boss') return edits.set(init, JSON.stringify({lid}))
      if (['pairs','timings','players','defaultFacing'].includes(key)) {
        const obj = key === 'defaultFacing' ? init.arguments[0] : init
        const entry = obj.properties.find(p => p.name.text === kind)
        edits.set(obj, '{' + (entry?.getText() ?? '') + '}')
        if (entry) visit(entry)
        return
      }
    }
    if (node.parent === body && ts.isForOfStatement(node) && ts.isArrayLiteralExpression(node.expression)) {
      const selected = node.expression.elements.find(row => row.elements[0].text === kind)
      assert(selected, 'Missing verdict track for ' + kind)
      edits.set(node.expression, '[' + selected.getText() + ']')
      visit(selected)
      visit(node.statement)
      return
    }
    if (ts.isConditionalExpression(node)) {
      const test = node.condition.getText()
      let picked
      if (test === 'i>1' && node.parent.left?.getText() === 'cache[i]') {
        picked = kind === 'robot' ? node.whenTrue : node.whenFalse
      }
      if (kind !== 'robot' && test.startsWith("kind==='robot'")) picked = node.whenFalse
      if (picked) {
        edits.set(node, picked.getText())
        visit(picked)
        return
      }
    }
    if (kind !== 'robot' && ts.isIfStatement(node) && node.expression.getText() === "kind==='robot'") {
      assert(!node.elseStatement)
      return edits.set(node, '')
    }
    if (ts.isIdentifier(node)) {
      const sym = ts.isShorthandPropertyAssignment(node.parent)
        ? checker.getShorthandAssignmentValueSymbol(node.parent) : checker.getSymbolAtLocation(node)
      for (let decl of sym?.declarations ?? []) {
        while (ts.isBindingElement(decl) || ts.isBindingPattern(decl)) decl = decl.parent
        if (ts.isVariableDeclaration(decl)) decl = decl.parent.parent
        if (decl.parent === body) retain(decl)
      }
    }
    ts.forEachChild(node, visit)
  }
  for (const stmt of statements) {
    if (ts.isFunctionDeclaration(stmt) || ts.isVariableStatement(stmt)) continue
    // Separate per-rig additions to the player and timing tables.
    const registration = stmt.getText().match(/\b(?:players|timings)\.(\w+)/)
    if (!registration || registration[1] === kind) retain(stmt)
  }
  for (const stmt of statements) if (!keep.has(stmt)) edits.set(stmt, '')
  const chunks = ['(()=>']
  let offset = body.getStart()
  for (const [node, replacement] of [...edits].sort(([a],[b]) => a.pos-b.pos)) {
    const start = replacement === '' ? node.getFullStart() : node.getStart()
    assert(offset <= start, 'Overlapping edits in ' + kind)
    chunks.push(src.slice(offset, start), replacement)
    offset = node.end
  }
  chunks.push(src.slice(offset, body.end), ')()')
  return chunks.join('')
}

function emit(name, text) {
  const where = path.join(output, name)
  if (checking) {
    assert(fs.existsSync(where) && fs.readFileSync(where,'utf8') === text,
      name + ' is stale or missing. Run npm run build:characters.')
  } else fs.writeFileSync(where, text)
}
if (!checking) fs.mkdirSync(output, {recursive:true})
for (const kind of characters) {
  const runtime = link(kind)
  const banner = '// Middle Management · ' + kind + ' · generated by scripts/characters.cjs\n'
  const decl = types.slice(types.indexOf('export type Character ='), types.indexOf('declare global')).trimEnd()
  assert(decl.startsWith('export type Character =') && decl.endsWith('export default MiddleManagement'))
  emit(kind+'.d.ts', banner + "export declare const characters: readonly ['" + kind + "']\n" + decl + '\n')
  emit(kind+'.js', license + banner + 'globalThis.MiddleManagement=' + runtime + '\n')
  emit(kind+'.cjs', license + banner + 'module.exports=' + runtime + '\n')
  emit(kind+'.mjs', license + banner + 'const runtime=' + runtime + '\nexport default runtime\nexport const { ' + exportsList + ' } = runtime\n')
}
