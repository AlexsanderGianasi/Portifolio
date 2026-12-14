/* global process, fetch, window, PerformanceObserver, WebGL2RenderingContext, HTMLCanvasElement, setTimeout, console, performance */
import { chromium } from '@playwright/test'
import { routes, save } from './collect.mjs'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4594'
const mode = process.argv[2]
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL ?? 'msedge' })
const plans = {
  chunks: { keys: ['journeyEN', 'soft', 'odonto'], variants: ['control', 'earlier-hints'] },
  'chunks-extra': { keys: ['soft'], variants: ['control', 'earlier-hints'] },
  motion: { keys: ['journey'], variants: ['control', 'without-webgl'] },
  filters: { keys: ['services'], variants: ['control', 'without-backdrop-filter'] },
  bakery: { keys: ['bella'], variants: ['control', 'ready-dismissal'] },
}
const cases = plans[mode]
if (!cases) throw new Error('Specify chunks, chunks-extra, motion, filters or bakery')

function earlierHints(html) {
  // Keep the same assets, types and URLs. Advance the discovery of route hints only.
  const hints = []
  const modified = html.replace(/<link rel="(modulepreload|stylesheet)" crossorigin href="\.\.?(?:\/\.\.)*\/assets\/(?:journey|skills-page|compass|shield-check|heart-handshake|circle-check|clipboard-list)-[^"]+">/g,
    tag => { hints.push(tag); return '' })
  if (!hints.length) return html
  return modified.replace(/(<script type="module"[^>]*>)/, (_, entry) => hints.join('') + entry)
}

const samples = []
function statistics(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (!sorted.length) return null
  const middle = Math.floor(sorted.length / 2)
  return { count: sorted.length, min: sorted[0], max: sorted.at(-1),
    median: sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2 }
}

function summarize() {
  const groups = {}
  for (const key of cases.keys) {
    for (const variant of cases.variants) {
      const runs = samples.filter(sample => sample.key === key && sample.variant === variant && sample.tasks)
      groups[key + '/' + variant] = {
        lcp: statistics(runs.map(run => run.lcp.filter(candidate => candidate.startTime <= 8000).at(-1)?.startTime)),
        longTaskExcess: statistics(runs.map(run => run.tasks.reduce((sum, task) =>
          sum + Math.max(0, Math.min(8000, task.startTime + task.duration) - task.startTime - 50), 0))),
        draws: statistics(runs.map(run => run.draws)),
        bakeryReady: statistics(runs.map(run => run.bakeryReady)),
      }
    }
  }
  return groups
}

try {
  const first = mode === 'chunks-extra' ? 4 : 1
  const last = mode === 'chunks-extra' ? 5 : 3
  for (let index = first; index <= last; index++) {
    for (const key of cases.keys) {
      for (const variant of (index % 2 ? cases.variants : [...cases.variants].reverse())) {
        const context = await browser.newContext({
          viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
          colorScheme: key.endsWith('EN') ? 'light' : 'dark',
        })
        const page = await context.newPage()
        try {
          await context.addInitScript(disable => {
            const original = HTMLCanvasElement.prototype.getContext
            const draw = WebGL2RenderingContext.prototype.drawArrays
            window.probe = { tasks: [], lcp: [], draws: 0 }
            window.addEventListener('bella-massa-ready', () => { window.probe.bakeryReady = performance.now() }, { once: true })
            WebGL2RenderingContext.prototype.drawArrays = function (...args) {
              window.probe.draws++
              return draw.apply(this, args)
            }
            if (disable) HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
              return kind === 'webgl2' ? null : original.call(this, kind, ...args)
            }
            new PerformanceObserver(list => window.probe.tasks.push(...list.getEntries().map(entry => entry.toJSON())))
              .observe({ type: 'longtask', buffered: true })
            new PerformanceObserver(list => window.probe.lcp.push(...list.getEntries().map(entry => entry.toJSON())))
              .observe({ type: 'largest-contentful-paint', buffered: true })
          }, variant === 'without-webgl')
          const url = origin + routes[key]
          if (mode.startsWith('chunks') || mode === 'filters') {
            const source = await (await fetch(url)).text()
            const body = variant === 'earlier-hints' ? earlierHints(source)
              : variant === 'without-backdrop-filter' ? source.replace('</head>', '<style>* { backdrop-filter: none !important }</style></head>')
              : source
            if (variant !== 'control' && body === source) {
              samples.push({ index, key, variant, skipped: 'Nenhum hint elegível foi alterado' })
              continue
            }
            await page.route(url, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body }))
          }
          if (mode === 'bakery') {
            const script = origin + '/projects/padaria/portfolio-extras.js'
            const original = await (await fetch(script)).text()
            const body = variant === 'control' ? original : original.replace(
              'window.setTimeout(removeLoader, 3000)',
              `window.setTimeout(removeLoader, 3000)
if (window.bellaMassaReady) removeLoader()
else window.addEventListener('bella-massa-ready', removeLoader, { once: true })`,
            )
            if (variant !== 'control' && body === original) throw new Error('The expected demo integration loader was not found')
            await page.route(script, route => route.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body }))
          }
          const session = await context.newCDPSession(page)
          await session.send('Network.enable')
          await session.send('Network.setCacheDisabled', { cacheDisabled: true })
          await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
          await session.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000 })
          await page.goto(url, { waitUntil: 'commit' })
          const sample = await page.evaluate(async () => {
            await new Promise(resolve => setTimeout(resolve, Math.max(0, 8000 - performance.now())))
            return { ...window.probe, elapsed: performance.now(), assets: performance.getEntriesByType('resource')
              .map(entry => ({ url: entry.name, start: entry.startTime, end: entry.responseEnd, bytes: entry.encodedBodySize })) }
          })
          samples.push({ index, key, variant, ...sample })
          console.log(mode, index, key, variant, sample.lcp.at(-1)?.startTime)
        } catch (error) {
          samples.push({ index, key, variant, error: String(error) })
        } finally {
          await context.close()
          const output = { chunks: 'chunk-experiments.json', 'chunks-extra': 'chunk-experiments-extra.json', motion: 'motion-experiments.json',
            filters: 'filter-experiments.json', bakery: 'bakery-loader-experiment.json' }
          await save(output[mode], {
            cases, startupMs: 8000, samples, summary: summarize(), noProductionFlags: true,
            limitation: {
              chunks: 'HTML interceptado igualmente nas duas variantes. O ensaio não altera grafo ou bytes de módulos.',
              'chunks-extra': 'Confirmação de Soft Skills com as mesmas variantes e ordem alternada.',
              motion: 'Intercepta somente getContext(webgl2). Wrapper de draws presente nas duas variantes.',
              filters: 'HTML interceptado igualmente nas duas variantes. Altera somente backdrop-filter.',
              bakery: 'Intercepta o JS auxiliar nas duas variantes. A variável isolada é a dispensa do overlay pelo evento real de prontidão.',
            }[mode],
          })
        }
      }
    }
  }
} finally {
  await browser.close()
}

