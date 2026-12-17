/* global process, URL */
import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const phase = process.argv[2]
if (phase !== 'before' && phase !== 'after') throw new Error('Use before ou after')
const hash = createHash('sha256')
let files = 0
let bytes = 0

async function visit(folder, prefix = '') {
  const entries = await readdir(folder, { withFileTypes: true })
  entries.sort((first, second) => first.name.localeCompare(second.name, 'en'))
  for (const entry of entries) {
    const path = join(folder, entry.name)
    const relative = prefix + entry.name
    if (entry.isDirectory()) await visit(path, relative + '/')
    if (!entry.isFile()) continue
    const content = await readFile(path)
    const digest = createHash('sha256').update(content).digest('hex')
    hash.update(JSON.stringify([relative, content.length, digest]) + '\n')
    files++
    bytes += content.length
  }
}

await visit('uploads')
const current = { files, bytes, sha256: hash.digest('hex') }
const previous = JSON.parse(await readFile(new URL('../../portfolio-11-7/data/uploads-after.json', import.meta.url), 'utf8'))
await writeFile(new URL(`../data/uploads-${phase}.json`, import.meta.url), JSON.stringify(current, null, 2) + '\n')
if (JSON.stringify(current) !== JSON.stringify(previous)) throw new Error('Fingerprint divergente da 11.7')
