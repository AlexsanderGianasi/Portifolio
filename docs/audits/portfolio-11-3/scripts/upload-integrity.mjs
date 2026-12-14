/* global process */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after')
const omitted = ['.git', '.next', 'node_modules']
const digest = createHash('sha256')
let files = 0
let bytes = 0
async function visit(relative) {
  const entries = (await readdir(join('uploads', relative), { withFileTypes: true }))
    .sort((left, right) => left.name.localeCompare(right.name, 'en'))
  for (const entry of entries) {
    const path = relative ? relative + '/' + entry.name : entry.name
    if (entry.isDirectory() && !omitted.includes(entry.name)) await visit(path)
    if (!entry.isFile()) continue
    const source = await readFile(join('uploads', path))
    digest.update(JSON.stringify([path, source.length, createHash('sha256').update(source).digest('hex')]) + '\n')
    files++
    bytes += source.length
  }
}
await visit('')
const data = { files, bytes, sha256: digest.digest('hex'), excludedDirectories: omitted }
await writeFile(`docs/audits/portfolio-11-3/data/uploads-${phase}.json`, JSON.stringify(data, null, 2) + '\n')
