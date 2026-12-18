import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { URL } from 'node:url'
import { gzipSync } from 'node:zlib'

const config = new URL('./performance-budgets.json', import.meta.url)
const { routes } = JSON.parse(await readFile(config, 'utf8'))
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
  console.log(file, delivery, exceeded)
  if (exceeded.length) process.exitCode = 1
}
