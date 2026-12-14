/* global console, process */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { URL } from 'node:url'
import { gzipSync } from 'node:zlib'

const data = 'docs/audits/portfolio-11-3/data'
const { routes } = JSON.parse(await readFile(join(data, 'performance-budgets.json'), 'utf8'))
const results = []
for (const { file, budgets } of routes) {
  const html = await readFile(join('dist', file), 'utf8')
  const address = new URL(file, 'https://local.test/')
  const base = new URL(html.match(/<base href="([^"]+)"/)?.[1] ?? address, address)
  const paths = new Set([...html.matchAll(/<(?:link|script)\b[^>]*\b(?:href|src)="([^"]+\.(?:js|css))"/g)]
    .map(match => new URL(match[1], base))
    .filter(url => url.origin === address.origin)
    .map(url => url.pathname.slice(1)))
  const delivery = { jsGzip: 0, cssGzip: 0 }
  for (const path of paths) {
    const type = path.endsWith('.js') ? 'jsGzip' : 'cssGzip'
    delivery[type] += gzipSync(await readFile(join('dist', path))).length
  }
  const exceeded = Object.keys(delivery).filter(key => budgets[key] !== undefined && delivery[key] > budgets[key])
  results.push({ file, delivery, exceeded, passed: !exceeded.length })
  console.log(file, delivery, exceeded)
}
await writeFile(join(data, 'budget-check.json'), JSON.stringify(results, null, 2) + '\n')
if (results.some(result => !result.passed)) process.exitCode = 1
