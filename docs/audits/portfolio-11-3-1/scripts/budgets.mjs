/* global process, URL */
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import { data, save } from './collect.mjs'

const prior = new URL('../../portfolio-11-3/data/performance-budgets.json', import.meta.url)
const { routes } = JSON.parse(await readFile(prior, 'utf8'))
const results = []
for (const route of routes) {
  const html = await readFile(join('dist', route.file), 'utf8')
  const url = new URL(route.file, 'http://localhost/')
  const base = new URL(html.match(/<base href="([^"]+)"/)?.[1] ?? url, url)
  const assets = new Set([...html.matchAll(/<(?:link|script)\b[^>]*\b(?:href|src)="([^"]+\.(?:js|css))"/g)]
    .map(match => new URL(match[1], base))
    .filter(asset => asset.origin === url.origin)
    .map(asset => asset.pathname.slice(1)))
  const gzip = { jsGzip: 0, cssGzip: 0 }
  for (const file of assets) {
    gzip[file.endsWith('.js') ? 'jsGzip' : 'cssGzip'] += gzipSync(await readFile(join('dist', file))).length
  }
  const exceeded = Object.keys(gzip).filter(metric => gzip[metric] > route.budgets[metric])
  results.push({ route: route.key, file: route.file, gzip, budgets: route.budgets, exceeded })
}
let runtime = null
try {
  const outcomes = JSON.parse(await readFile(new URL('performance-after.json', data), 'utf8'))
  runtime = routes.map(route => {
    const sample = outcomes[route.key + '/direct']
    const checks = Object.entries(route.thresholdB).map(([metric, threshold]) => {
      const median = sample?.[metric === 'taskMs' ? 'taskHistorical' : metric]?.median
      return { metric, median, threshold, passed: median === undefined ? null : median <= threshold }
    })
    return { route: route.key, checks }
  })
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
await save('budget-check.json', { static: results, runtime,
  resourceBudgets: 'Medianas CDP até load + 950 ms usando transferSize e as extensões do coletor 11.3. Os limites são mantidos.' })
if (results.some(result => result.exceeded.length)) process.exitCode = 1
