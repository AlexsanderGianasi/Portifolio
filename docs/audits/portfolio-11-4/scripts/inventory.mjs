/* global process, URL */
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { extname, join, posix } from 'node:path'
import { gzipSync } from 'node:zlib'
import ts from 'typescript'

const phase = process.argv[2]
if (!['before', 'after', 'verified'].includes(phase)) throw new Error('Use before, after ou verified')
const out = new URL('../data/', import.meta.url)
const save = (name, value) => writeFile(new URL(name + '-' + phase + '.json', out), JSON.stringify(value, null, 2) + '\n')
const filesIn = async directory => (await readdir(directory, { withFileTypes: true, recursive: true }))
  .filter(file => file.isFile()).map(file => join(file.parentPath, file.name).replaceAll('\\', '/')).sort()
const inventory = {}
for (const folder of ['src', 'scripts', 'tests', 'projects/odontoflow', 'projects/padaria']) inventory[folder] = await filesIn(folder)
await save('inventory', inventory)
const files = [...inventory.src, ...inventory['projects/odontoflow'], ...inventory['projects/padaria'], 'vite.config.ts']
const paths = new Set(files)
const graph = {}
const assertions = []
const components = []
for (const file of files.filter(file => /\.tsx?$/.test(file))) {
  const source = ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const edges = []
  const record = (specifier, kind) => {
    const base = posix.normalize(posix.join(posix.dirname(file), specifier))
    const target = specifier.startsWith('.') ? [base, base + '.ts', base + '.tsx'].find(candidate => paths.has(candidate)) : null
    edges.push({ specifier, kind, target: target ?? null })
  }
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      record(node.moduleSpecifier.text, node.importClause?.isTypeOnly || node.isTypeOnly ? 'type' : 'static')
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && ts.isStringLiteral(node.arguments[0])) record(node.arguments[0].text, 'dynamic')
    if (ts.isAsExpression(node) && node.type.getText(source) !== 'const' || ts.isNonNullExpression(node) || node.kind === ts.SyntaxKind.AnyKeyword) {
      assertions.push({ file, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1, kind: ts.SyntaxKind[node.kind], expression: node.getText(source).slice(0, 130) })
    }
    if (file.endsWith('.tsx') && ts.isFunctionDeclaration(node) && /^[A-Z]/.test(node.name?.text ?? '')) {
      components.push({ file, name: node.name.text, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1 })
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  graph[file] = edges
}
const visiting = new Set()
const finished = new Set()
const cycles = []
function walk(file) {
  if (finished.has(file)) return
  visiting.add(file)
  for (const edge of graph[file] ?? []) {
    if (edge.kind !== 'static' || !edge.target || !graph[edge.target]) continue
    if (visiting.has(edge.target)) {
      const path = [...visiting]
      cycles.push([...path.slice(path.indexOf(edge.target)), edge.target])
    } else walk(edge.target)
  }
  visiting.delete(file)
  finished.add(file)
}
Object.keys(graph).forEach(walk)
await save('dependency-graph', { graph, staticRuntimeCycles: cycles })
await save('typescript-inventory', assertions)
await save('components-inventory', components)
const styles = []
for (const file of inventory.src.filter(file => file.endsWith('.css'))) {
  const source = await readFile(file, 'utf8')
  styles.push({ file, lines: source.split('\n').length, important: [...source.matchAll(/!important/g)].length,
    breakpoints: [...new Set([...source.matchAll(/\((?:(?:min|max)-width):[^)]+\)/g)].map(match => match[0]))],
    tokens: [...new Set([...source.matchAll(/var\((--[\w-]+)/g)].map(match => match[1]))],
  })
}
await save('css-inventory', styles)
const distFiles = await filesIn('dist')
const bundles = []
for (const file of distFiles.filter(file => /\.(js|css|html)$/.test(extname(file)))) {
  const bytes = await readFile(file)
  bundles.push({ file, bytes: bytes.length, gzip: gzipSync(bytes).length, sha256: createHash('sha256').update(bytes).digest('hex') })
}
await save('bundles', bundles)
const hash = createHash('sha256')
let count = 0
let bytes = 0
async function hashUploads(folder, prefix = '') {
  const entries = (await readdir(folder, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))
  for (const entry of entries) {
    const relative = prefix + entry.name
    const path = join(folder, entry.name)
    if (entry.isDirectory()) await hashUploads(path, relative + '/')
    if (!entry.isFile()) continue
    const file = await readFile(path)
    hash.update(JSON.stringify([relative, file.length, createHash('sha256').update(file).digest('hex')]) + '\n')
    count++
    bytes += file.length
  }
}
await hashUploads('uploads')
await save('uploads', { files: count, bytes, sha256: hash.digest('hex') })
