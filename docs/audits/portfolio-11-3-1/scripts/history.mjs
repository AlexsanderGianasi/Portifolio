/* global process, URL */
import { readFile, readdir, stat } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { save } from './collect.mjs'

const history = new URL('../../portfolio-11/', import.meta.url)
const previous = new URL('../../portfolio-11-3/', import.meta.url)
const json = async (base, path) => {
  const bytes = await readFile(new URL(path, base))
  return JSON.parse(path.endsWith('.gz') ? gunzipSync(bytes) : bytes)
}
const extract = lhr => ({
  fetchTime: lhr.fetchTime, requestedUrl: lhr.requestedUrl, finalDisplayedUrl: lhr.finalDisplayedUrl,
  version: lhr.lighthouseVersion, settings: lhr.configSettings, environment: lhr.environment,
  score: lhr.categories.performance.score * 100, warnings: lhr.runWarnings,
  lcp: lhr.audits['largest-contentful-paint']?.numericValue,
  tbt: lhr.audits['total-blocking-time']?.numericValue,
  metrics: lhr.audits.metrics?.details?.items,
  mainThread: lhr.audits['mainthread-work-breakdown']?.details?.items,
  lcpBreakdown: lhr.audits['lcp-breakdown-insight']?.details,
  lcpDiscovery: lhr.audits['lcp-discovery-insight']?.details,
})
const routes = { home: 'home', journey: 'journey', services: 'servicos', contact: 'contato', projects: 'projetos', hard: 'habilidades', soft: null, bella: null, hs: null, odonto: null }
const comparison = {}
for (const [key, old] of Object.entries(routes)) {
  comparison[key] = { original: old ? extract(await json(history, 'evidences/lighthouse/' + old + '.json')) : null }
  for (const phase of ['before', 'after']) {
    const folder = 'evidence/lighthouse/' + phase + '/'
    const files = await readdir(new URL(folder, previous))
    comparison[key][phase] = await Promise.all(files.filter(name => name.startsWith(key + '-')).map(async name => ({ file: folder + name, ...extract(await json(previous, folder + name)) })))
  }
}
await save('lighthouse-config-comparison.json', comparison)

const uploads = new URL('../../../../uploads/', import.meta.url)
const expected = await json(previous, 'data/uploads-after.json')
async function inventory(excluded) {
  const hash = createHash('sha256')
  let files = 0
  let bytes = 0
  async function visit(folder, prefix) {
    const entries = (await readdir(folder, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))
    for (const entry of entries) {
      const path = prefix + entry.name
      if (entry.isDirectory()) {
        if (!excluded.includes(entry.name)) await visit(new URL(encodeURIComponent(entry.name) + '/', folder), path + '/')
      } else if (entry.isFile()) {
        const file = new URL(encodeURIComponent(entry.name), folder)
        const size = (await stat(file)).size
        const source = await readFile(file)
        hash.update(JSON.stringify([path, size, createHash('sha256').update(source).digest('hex')]) + '\n')
        files++
        bytes += size
      }
    }
  }
  await visit(uploads, '')
  return { files, bytes, sha256: hash.digest('hex'), excludedDirectories: excluded }
}
const source = await inventory(expected.excludedDirectories)
const allRegularFiles = await inventory([])
const phase = process.argv[2]
await save('uploads-' + phase + '.json', { source, allRegularFiles, matches11_3: source.sha256 === expected.sha256 })

