import { readFile, writeFile } from 'node:fs/promises'
import { URL } from 'node:url'

const data = new URL('../data/', import.meta.url)
const read = async file => (await readFile(new URL(file, data), 'utf8')).replace(/^\uFEFF/, '')
const readJson = async file => JSON.parse(await read(file))
const save = (file, value) => writeFile(new URL(file, data), JSON.stringify(value, null, 2) + '\n')
const phases = ['before', 'after']

for (const name of ['responsive-matrix', 'continuous-width-scan']) {
  const csv = await Promise.all(phases.map(phase => read(name + '-' + phase + '.csv')))
  const header = 'phase,' + csv[0].split('\n')[0]
  const lines = csv.flatMap((text, index) => text.trimEnd().split('\n').slice(1).map(line => phases[index] + ',' + line))
  await writeFile(new URL(name + '.csv', data), [header, ...lines, ''].join('\n'))
}

const overflow = {}
const collisions = {}
for (const phase of phases) {
  const [matrix, sweep, orbit, original, scroll] = await Promise.all([
    readJson('responsive-matrix-' + phase + '.json'),
    readJson('continuous-width-scan-' + phase + '.json'),
    readJson('orbit-' + phase + '.json'),
    readJson('original-collisions-' + phase + '.json'),
    readJson('scroll-collisions-' + phase + '.json'),
  ])
  overflow[phase] = {
    routes: matrix.routes.length, dimensions: matrix.sizes, distinctWidths: sweep.distinctWidths,
    measurements: { matrix: matrix.measurements, sweep: sweep.measurements, scroll: scroll.measurements },
    ranges: sweep.ranges,
    maximum: Math.max(0, ...matrix.ranges.map(x => x.maximum), ...sweep.ranges.map(x => x.maximum)),
    unexpectedHttpErrors: [...matrix.httpErrors, ...sweep.httpErrors].length,
    orbit,
  }
  const matrixContacts = [...matrix.collisionSamples, ...sweep.collisionSamples].flatMap(row => row.collisions)
  const scrollContacts = scroll.findings.flatMap(row => row.collisions)
  collisions[phase] = {
    original,
    matrixIncidents: matrixContacts.length,
    scrollIncidents: scrollContacts.length,
    distinctControlLabels: new Set([...matrixContacts, ...scrollContacts].map(x => x.label)).size,
    scroll,
  }
}
overflow.boundaries = await readJson('orbit-boundaries.json')
await save('overflow-results.json', overflow)
await save('collision-results.json', collisions)

async function playwright(file) {
  const { stats } = await readJson(file)
  return { file, passed: stats.expected, failed: stats.unexpected, skipped: stats.skipped, flaky: stats.flaky, durationMs: Math.round(stats.duration) }
}
async function nodeSuite(file) {
  const output = await read(file)
  const count = keyword => Number(output.match(new RegExp(keyword + ' (\\d+)'))?.[1])
  const result = { file, passed: count('pass'), failed: count('fail'), skipped: count('skipped') }
  if (Object.values(result).some(value => Number.isNaN(value))) throw Error('Contagem incompleta em ' + file)
  return result
}
const tests = {
  baseline: await readJson('baseline.json'),
  global: await playwright('playwright-after.json'),
  crossBrowser: await playwright('playwright-cross-browser.json'),
  isolatedRetests: await Promise.all([playwright('playwright-firefox-retest.json'), playwright('playwright-webkit-retest.json')]),
  unit: await nodeSuite('unit-tests.txt'),
  projectImport: await nodeSuite('project-tests.txt'),
  lint: { status: 'passed', file: 'lint.txt' },
  typecheck: { status: 'passed', file: 'typecheck.txt' },
  build: { status: 'passed', file: 'build.txt' },
  pending: ['iPhone físico', 'Android físico', 'iPad físico', 'tecnologias assistivas', 'zoom nativo e por pinça', 'teclado virtual', 'hospedagem e HTTP públicos', 'EmailJS real', 'performance'],
}
await save('test-results.json', tests)
