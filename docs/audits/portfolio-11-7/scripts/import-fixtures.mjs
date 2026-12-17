/* global process, URL */
import { execFile } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const folder = await mkdtemp(join(tmpdir(), 'portfolio-117-fixtures-'))
for (const name of ['src','scripts','docs']) await mkdir(join(folder, name))
for (const name of ['projects.mjs','project-import.mjs']) await copyFile('scripts/' + name, join(folder, 'scripts', name))
await writeFile(join(folder, 'package.json'), '{"type":"module"}')
await writeFile(join(folder, 'src/project-drafts.ts'), 'export const projectDrafts = []')
await writeFile(join(folder, 'src/commercial.ts'), 'export const services = []')
const local = { pt: 'Projeto de teste', en: 'Test project' }
const sample = {
  id: 'audit-fixture', slug: 'audit-fixture', title: 'Audit fixture', description: local, fullDescription: local, category: local,
  status: 'demo', kind: 'demo', stage: 'demo', group: ['web'], technologies: ['TypeScript'], published: true,
}
const assetsMissing = { ...sample, image: { src: './images/audit-fixture.webp', width: 10, height: 10, alt: local }, demoUrl: './projects/audit-fixture/' }
const tests = [
  ['valid', [sample], { version: 1, entries: [] }],
  ['duplicate', [sample, sample], { version: 1, entries: [] }],
  ['missing-refs', [assetsMissing], { version: 1, entries: [] }],
  ['incomplete-language', [{ ...sample, fullDescription: { pt: 'Teste' } }], { version: 1, entries: [] }],
  ['invalid-registry-version', [sample], { version: 2, entries: [] }],
  ['null-registry-entry', [sample], { version: 1, entries: [null] }],
]
const results = []
for (const [name, entries, registry] of tests) {
  await writeFile(join(folder, 'src/portfolio-projects.ts'),
    'export const publishedEntries = ' + JSON.stringify(entries) +
    '\nexport const projectEntries = publishedEntries\n' +
    'export const projectGroups = { web: true }, projectKinds = { demo:true }, projectStages = projectKinds, projectStatus = projectKinds')
  await writeFile(join(folder, 'docs/project-imports.json'), JSON.stringify(registry))
  try {
    const output = await run(process.execPath, ['scripts/projects.mjs','validate'], { cwd: folder })
    results.push({ name, exit: 0, diagnostic: output.stdout.trim() })
  } catch (error) {
    results.push({ name, exit: error.code, diagnostic: error.stderr.trim() })
  }
}
await writeFile(new URL('../data/import-fixtures.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
