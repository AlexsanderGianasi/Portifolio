/* global console, process, URL */
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

const local = process.env.AUDIT_TOOLS ?? join(tmpdir(), 'portfolio-11-tools/node_modules')
const { default: lighthouse } = await import(pathToFileURL(join(local, 'lighthouse/core/index.js')).href)
const { launch } = await import(pathToFileURL(join(local, 'chrome-launcher/dist/index.js')).href)
const options = {
  onlyCategories: ['performance'], throttlingMethod: 'simulate', logLevel: 'error', output: 'json',
  screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
  throttling: { rttMs: 150, throughputKbps: 1600, cpuSlowdownMultiplier: 4, requestLatencyMs: 150,
    downloadThroughputKbps: 1600, uploadThroughputKbps: 800 },
}
const evidence = new URL('../evidence/lighthouse/', import.meta.url)
await mkdir(evidence, { recursive: true })
const results = []
for (let run = 1; run <= 3; run++) {
  for (const [phase, port] of run % 2 ? [['before', 4597], ['after', 4599]] : [['after', 4599], ['before', 4597]]) {
    const browser = await launch({
      chromePath: process.env.AUDIT_CHROME ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      chromeFlags: ['--headless=new', '--no-first-run', '--disable-extensions'],
    })
    try {
      const { lhr } = await lighthouse(`http://127.0.0.1:${port}/projects/padaria/`, { ...options, port: browser.port })
      if (lhr.runtimeError) throw new Error(lhr.runtimeError.message)
      const file = `${phase}-bella-${run}.json.gz`
      await writeFile(new URL(file, evidence), gzipSync(JSON.stringify(lhr)))
      const metrics = Object.fromEntries(['largest-contentful-paint', 'total-blocking-time', 'first-contentful-paint', 'speed-index', 'cumulative-layout-shift']
        .map(key => [key, lhr.audits[key].numericValue]))
      results.push({ phase, run, file, score: lhr.categories.performance.score * 100, metrics, version: lhr.lighthouseVersion })
      console.log(phase, run, results.at(-1).score, metrics['largest-contentful-paint'])
    } finally { await browser.kill() }
    await writeFile(new URL('../data/bella-lighthouse.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
  }
}
