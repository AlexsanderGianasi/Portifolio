/* global console */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = 'docs/audits/portfolio-11-3/data'
const load = async name => {
  try {
    return JSON.parse(await readFile(join(root, name + '.json'), 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return {}
  }
}

const files = await Promise.all(['performance-before', 'performance-after', 'lighthouse-before', 'lighthouse-after'].map(load))
const [before, after, lighthouseBefore, lighthouseAfter] = files
const sum = (entries, filter = () => true) => entries.filter(filter).reduce((total, entry) => total + entry.transfer, 0)
const byExtension = pattern => entry => pattern.test(entry.path)
const browserMetrics = {
  fcp: run => run.fcp,
  lcp: run => run.lcp,
  cls: run => run.cls,
  ttfb: run => run.ttfb,
  load: run => run.load,
  longTasks: run => run.longTasks.length,
  scriptMs: run => run.cdp.ScriptDuration * 1000,
  styleMs: run => run.cdp.RecalcStyleDuration * 1000,
  layoutMs: run => run.cdp.LayoutDuration * 1000,
  taskMs: run => run.cdp.TaskDuration * 1000,
  requests: run => run.resources.length + 1,
  transfer: run => run.html + sum(run.resources),
  decoded: run => run.resources.reduce((total, entry) => total + entry.decoded, 0),
  js: run => sum(run.resources, byExtension(/\.m?js(?:\?|$)/)),
  css: run => sum(run.resources, byExtension(/\.css(?:\?|$)/)),
  images: run => sum(run.resources, byExtension(/\.(?:webp|png|jpe?g|avif|svg|ico)(?:\?|$)/)),
  fonts: run => sum(run.resources, byExtension(/\.woff2?(?:\?|$)/)),
}
const lighthouseMetrics = Object.fromEntries([
  'score', 'first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time',
  'cumulative-layout-shift', 'speed-index', 'server-response-time', 'bootup-time', 'mainthread-work-breakdown',
].map(key => [key, run => run[key]]))

export function stats(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (!sorted.length) return {}
  const min = sorted[0]
  const max = sorted.at(-1)
  const center = (sorted.length - 1) / 2
  return { n: sorted.length, min, median: (sorted[Math.floor(center)] + sorted[Math.ceil(center)]) / 2, max, spread: max - min }
}

const rows = []
function compare(method, baseline, current, metrics) {
  for (const key of new Set([...Object.keys(baseline), ...Object.keys(current)])) {
    for (const [metric, value] of Object.entries(metrics)) {
      const collect = samples => stats((samples[key] ?? []).filter(run => !run.error).map(value))
      const old = collect(baseline)
      const next = collect(current)
      const delta = Number.isFinite(old.median) && Number.isFinite(next.median) ? next.median - old.median : null
      rows.push({ method, key, metric, old, next, delta })
    }
  }
}
compare('cdp', before.samples ?? {}, after.samples ?? {}, browserMetrics)
compare('lighthouse', lighthouseBefore, lighthouseAfter, lighthouseMetrics)
const fields = ['n', 'min', 'median', 'max', 'spread']
const round = number => Number.isFinite(number) ? Number(number.toFixed(3)) : ''
const csv = [
  ['method', 'scenario', 'metric', ...fields.map(key => 'before_' + key), ...fields.map(key => 'after_' + key), 'delta_median'],
  ...rows.map(({ method, key, metric, old, next, delta }) =>
    [method, key, metric, ...fields.map(field => round(old[field])), ...fields.map(field => round(next[field])), round(delta)]),
].map(row => row.join(',')).join('\n')
await writeFile(join(root, 'performance-comparison.csv'), csv + '\n')
await writeFile(join(root, 'performance-comparison.json'), JSON.stringify(rows, null, 2) + '\n')
console.log(`${rows.length} comparative metrics`)
