/* global URL */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { data, routes, save } from './collect.mjs'

const evidence = new URL('../evidence/', import.meta.url)
const previous = new URL('../../portfolio-11-3/data/', import.meta.url)
const read = async (base, file) => JSON.parse(await readFile(new URL(file, base), 'utf8'))
const optional = async file => {
  try { return await read(data, file) } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return null
  }
}
const round = value => Math.round(value * 10000) / 10000
const stats = values => {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length ? { n: sorted.length, min: round(sorted[0]),
    median: round(sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2),
    max: round(sorted.at(-1)) } : null
}
function blocking(entries, start, end) {
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null
  return entries.reduce((sum, entry) => {
    const overlap = Math.max(0, Math.min(end, entry.startTime + entry.duration) - Math.max(start, entry.startTime + 50))
    return sum + overlap
  }, 0)
}
function cls(entries) {
  let max = 0
  let sum = 0
  let start = -Infinity
  let previous = -Infinity
  for (const entry of entries.filter(entry => !entry.hadRecentInput)) {
    if (entry.startTime - start > 5000 || entry.startTime - previous > 1000) {
      sum = 0
      start = entry.startTime
    }
    sum += entry.value
    max = Math.max(max, sum)
    previous = entry.startTime
  }
  return max
}
function navigation(sample) {
  const { startup: { entries, resources, navigation }, historical } = sample
  const fcp = entries.paint?.find(entry => entry.name === 'first-contentful-paint')?.startTime
  const candidates = (entries['largest-contentful-paint'] ?? []).filter(entry => entry.startTime <= 8000)
  const long = entries.longtask ?? []
  const mark = name => entries.mark?.find(entry => entry.name === 'portfolio:' + name)?.startTime
  const elapsed = (start, end) => mark(end) === undefined ? null : mark(end) - mark(start)
  const end = historical.elapsed
  const captured = resources.filter(item => item.responseEnd <= end)
  const resourceBytes = (pattern) => captured.filter(item => pattern.test(item.name))
    .reduce((sum, item) => sum + item.transferSize, 0)
  return {
    fcp, lcp: candidates.at(-1)?.startTime, historicalLcp: candidates.filter(entry => entry.startTime <= end).at(-1)?.startTime,
    blocking8s: blocking(long, fcp, 8000), blockingHistorical: blocking(long, fcp, end),
    lateBlocking: blocking(long, end, 8000), taskHistorical: historical.taskMs,
    cls: cls((entries['layout-shift'] ?? []).filter(entry => entry.startTime <= 8000)),
    requests: captured.length + 1,
    transfer: navigation.transferSize + resourceBytes(/./),
    js: resourceBytes(/\.m?js(?:\?|$)/), images: resourceBytes(/\.(?:webp|png|jpe?g|avif|svg|ico)(?:\?|$)/),
    fonts: resourceBytes(/\.woff2?(?:\?|$)/),
    routePreparation: elapsed('route-start', 'route-ready'), hydrateCall: elapsed('hydrate-call', 'hydrate-return'),
    firstCommit: elapsed('hydrate-call', 'first-commit'), motion: elapsed('motion-start', 'motion-end'),
    eventDuration: Math.max(0, ...(sample.complete.entries.event ?? []).map(event => event.duration)),
  }
}
function tasks(trace) {
  const all = trace.traceEvents ?? trace
  const nav = all.find(event => event.name === 'navigationStart' && event.args?.data?.isOutermostMainFrame
    && /^https?:/.test(event.args.data.documentLoaderURL))
  if (!nav) return { error: 'Main-frame navigation missing' }
  const thread = all.filter(event => event.pid === nav.pid && event.tid === nav.tid && event.ph === 'X' && event.ts >= nav.ts)
  const selected = thread.filter(event => event.name === 'RunTask' && event.ts - nav.ts <= 8000000)
    .sort((a, b) => b.dur - a.dur).slice(0, 10)
  const types = /Layout|FunctionCall|ParseHTML|EvaluateScript|evaluateModule|Decode Image|Paint|CompileScript|FireAnimationFrame|RunMicrotasks/
  const threadNames = new Map(all.filter(event => event.ph === 'M' && event.name === 'thread_name')
    .map(event => [event.pid + '/' + event.tid, event.args.name]))
  const renderingThreads = all.filter(event => event.ph === 'X' && event.dur >= 25000
    && (event.name === 'GPUTask' || (event.name === 'RunTask' && /compositor|viz/i.test(threadNames.get(event.pid + '/' + event.tid) ?? ''))))
  const bottomUp = {}
  const top = selected.map(task => {
    const childEvents = thread.filter(event => event.ts >= task.ts && event.ts + event.dur <= task.ts + task.dur && types.test(event.name))
    const roots = childEvents.sort((a, b) => a.ts - b.ts || b.dur - a.dur)
    const stack = []
    for (const event of roots) {
      while (stack.length && event.ts >= stack.at(-1).event.ts + stack.at(-1).event.dur) stack.pop()
      const parent = stack.at(-1)
      const record = { event, child: 0 }
      if (parent) parent.child += event.dur
      stack.push(record)
      const key = [event.name, event.args?.data?.url ?? '(sem URL)'].join(' ')
      bottomUp[key] = (bottomUp[key] ?? 0) + event.dur
      if (parent) {
        const parentKey = [parent.event.name, parent.event.args?.data?.url ?? '(sem URL)'].join(' ')
        bottomUp[parentKey] -= event.dur
      }
    }
    return {
      startMs: round((task.ts - nav.ts) / 1000), durationMs: round(task.dur / 1000),
      threadCpuMs: task.tdur === undefined ? null : round(task.tdur / 1000),
      renderingOverlap: renderingThreads.map(event => ({
        type: event.name, thread: threadNames.get(event.pid + '/' + event.tid),
        overlapMs: round(Math.min(event.ts + event.dur, task.ts + task.dur) / 1000 - Math.max(event.ts, task.ts) / 1000),
      })).filter(event => event.overlapMs > 0).sort((a, b) => b.overlapMs - a.overlapMs).slice(0, 10),
      inspected: childEvents.sort((a, b) => b.dur - a.dur).slice(0, 12).map(event => ({
        type: event.name, durationMs: round(event.dur / 1000), attribution: event.args?.data ?? event.args?.beginData ?? null,
      })),
      confidence: 'Categoria pelos eventos do trace. Sobreposição é correlação. Componente depende de URL, stack, User Timing ou intervenção controlada.',
    }
  })
  return { pid: nav.pid, tid: nav.tid, top, bottomUpSelectedExclusiveMs: Object.fromEntries(Object.entries(bottomUp).sort((a, b) => b[1] - a[1]).map(([key, time]) => [key, round(time / 1000)])) }
}
const benchmark = {}
const criticalPath = {}
const hydration = {}
const performance = {}
for (const phase of ['before', 'after']) {
  const cdp = await optional('cdp-' + phase + '.json')
  const lighthouse = await optional('lighthouse-' + phase + '.json') ?? []
  if (phase === 'before') {
    const extra = await optional('lighthouse-before-extra.json') ?? []
    for (const sample of extra) {
      const same = lighthouse.find(run => run.key === sample.key && run.profile === sample.profile)
      if (sample.error || (same?.identity?.assets === sample.identity?.assets
        && same?.identity?.html[sample.key] === sample.identity?.html[sample.key])) lighthouse.push(sample)
    }
  }
  const methods = {}
  const failures = []
  criticalPath[phase] = {}
  hydration[phase] = {}
  for (const sample of cdp?.samples ?? []) {
    if (!sample.startup) { failures.push(sample); continue }
    const label = sample.key + '/' + sample.profile
    const values = navigation(sample)
    ;(methods[label] ??= []).push(values)
    ;(hydration[phase][label] ??= []).push({
      run: sample.index, marks: sample.startup.entries.mark, errors: sample.errors,
      menuOpen: sample.interaction?.menuOpen,
    })
    const { entries, resources } = sample.startup
    const candidates = entries['largest-contentful-paint'] ?? []
    ;(criticalPath[phase][label] ??= []).push({
      run: sample.index, candidates, milestone: sample.startup.navigation,
      requests: sample.requests, resourceTiming: resources.filter(resource =>
        candidates.some(candidate => candidate.url === resource.name) || /\.(?:js|css|woff2)(?:\?|$)/.test(resource.name)),
      lateLongTasks: (entries.longtask ?? []).filter(task => task.startTime > sample.historical.elapsed),
    })
  }
  for (const sample of lighthouse ?? []) {
    if (sample.error) { failures.push(sample); continue }
    const label = sample.key + '/lh-' + sample.profile
    ;(methods[label] ??= []).push({
      score: sample.score, lcp: sample['largest-contentful-paint'], fcp: sample['first-contentful-paint'],
      tbt: sample['total-blocking-time'], cls: sample['cumulative-layout-shift'], speedIndex: sample['speed-index'],
    })
  }
  performance[phase] = Object.fromEntries(Object.entries(methods).map(([method, runs]) =>
    [method, Object.fromEntries(Object.keys(runs[0]).map(metric => [metric, stats(runs.map(run => run[metric]))]))]))
  benchmark[phase] = {
    environment: cdp?.environment, identity: cdp?.identity, count: Object.fromEntries(Object.entries(methods).map(([key, runs]) => [key, runs.length])), failures,
  }
  await save('performance-' + phase + '.json', performance[phase])
}
const profiles = { direct: 'CDP mobile 390×844 DPR 2, 4×, 150 ms, 200000/100000 B/s',
  unlimited: 'CDP mobile 390×844 DPR 2 sem limitação', 'lh-11.0': 'Lighthouse com tela e throttle do LHR 11.0',
  'lh-simulate': 'Lighthouse simulado 390×844 DPR 2', 'lh-devtools': 'Lighthouse com throttling direto' }
await save('benchmark-validation.json', { profiles, fixedStartupMs: 8000, interactionWindowAfterMenuMs: 1200,
  historicalWindow: 'load + 950ms. Tempo real observado registrado junto ao comando CDP. Sem reaproveitamento.',
  blocking8s: 'Excesso de 50 ms por Long Task, entre FCP e 8000 ms. Métrica própria, distinta de TBT Lighthouse.',
  ...benchmark, gpuExperiment: await optional('lighthouse-gpu.json') })
await save('hydration-analysis.json', {
  userTiming: hydration,
  reactCommits: { before: await optional('react-commits-before.json'), after: await optional('react-commits-after.json') },
  desktopMarker: await optional('responsive-marker.json'),
  interpretation: 'Marcas de retorno e commit medem pontos diferentes. O hook do DevTools conta commits de raiz em uma coleta separada.',
})
await save('critical-path-analysis.json', criticalPath)
const thread = {}
for (const file of (await readdir(evidence)).filter(name => name.endsWith('-trace.json.gz') && !name.startsWith('pilot-'))) {
  const bytes = await readFile(new URL(file, evidence))
  thread[file] = tasks(JSON.parse(gunzipSync(bytes)))
}
await save('main-thread-analysis.json', thread)
const budget = await read(previous, 'performance-budgets.json')
await save('performance-budgets.json', budget)
const historical = await read(data, 'lighthouse-config-comparison.json')
const comparison11_3 = await readFile(new URL('performance-comparison.csv', previous), 'utf8')
const oldCdp = new Map(comparison11_3.trim().split(/\r?\n/).slice(1).map(row => {
  const [method, scenario, metric, , , before, , , , , after] = row.split(',')
  return [method + '/' + scenario + '/' + metric, [before, after]]
}))
const rows = ['route,method,metric,11_0,11_3_before,11_3_after,11_3_1_before_n,11_3_1_before_median,11_3_1_after_n,11_3_1_after_median,delta']
for (const key of Object.keys(routes)) {
  for (const method of Object.keys(profiles)) {
    const before = performance.before[key + '/' + method] ?? {}
    const after = performance.after[key + '/' + method] ?? {}
    for (const metric of new Set([...Object.keys(before), ...Object.keys(after)])) {
      const a = before[metric]
      const b = after[metric]
      const lhr = method === 'lh-simulate' || method === 'lh-11.0'
      const h = historical[key]
      const old = method === 'lh-11.0' && lhr ? h?.original?.[metric] : null
      const oldMetric = { fcp: 'fcp', historicalLcp: 'lcp', taskHistorical: 'taskMs', requests: 'requests',
        transfer: 'transfer', js: 'js', images: 'images', fonts: 'fonts' }[metric]
      const cdp = method === 'direct' && oldMetric ? oldCdp.get('cdp/B/' + key + '/' + oldMetric) : null
      const earlier = method === 'lh-simulate' ? stats(h?.before.map(sample => sample[metric]) ?? [])?.median : cdp?.[0]
      const later = method === 'lh-simulate' ? stats(h?.after.map(sample => sample[metric]) ?? [])?.median : cdp?.[1]
      rows.push([key, method, metric, old, earlier, later, a?.n, a?.median, b?.n, b?.median,
        a && b ? round(b.median - a.median) : null].join(','))
    }
  }
}
await writeFile(new URL('performance-comparison.csv', data), rows.join('\n') + '\n')

