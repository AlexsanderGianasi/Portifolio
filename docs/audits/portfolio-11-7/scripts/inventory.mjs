/* global process, URL */
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { extname, join } from 'node:path'
import { gzipSync } from 'node:zlib'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Use before ou after')
const output = name => new URL(`../data/${name}-${phase}.json`, import.meta.url)
const save = (name, value) => writeFile(output(name), JSON.stringify(value, null, 2) + '\n')
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const dist = process.env.AUDIT_DIST ?? 'dist'
const distFiles = await readdir(dist, { withFileTypes: true, recursive: true })
const bundles = []
for (const file of distFiles.filter(file => file.isFile() && ['.js', '.css', '.html'].includes(extname(file.name)))) {
  const path = join(file.parentPath, file.name)
  const bytes = await readFile(path)
  bundles.push({ file: 'dist/' + path.slice(dist.length + 1).replaceAll('\\', '/'), bytes: bytes.length, gzip: gzipSync(bytes).length, sha256: sha256(bytes) })
}
await save('bundles', bundles.sort((first, second) => first.file < second.file ? -1 : Number(first.file > second.file)))

const hash = createHash('sha256')
let count = 0
let bytes = 0
async function hashUploads(folder, prefix = '') {
  const entries = (await readdir(folder, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))
  for (const entry of entries) {
    const relative = prefix + entry.name
    const path = join(folder, entry.name)
    if (entry.isDirectory()) await hashUploads(path, relative + '/')
    if (!entry.isFile()) continue
    const file = await readFile(path)
    hash.update(JSON.stringify([relative, file.length, sha256(file)]) + '\n')
    count++
    bytes += file.length
  }
}
await hashUploads('uploads')
await save('uploads', { files: count, bytes, sha256: hash.digest('hex') })
