/* global process, URL */
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { save } from './collect.mjs'

const audit = new URL('../../portfolio-11/data/git-before.json', import.meta.url)
const old = JSON.parse(await readFile(audit, 'utf8'))
const candidates = [old.head, '2d698d4', 'fa8b1ca']
const changed = old.status.split(/[\r\n]+/).filter(Boolean).map(line => line.slice(3))
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const revisions = {}
for (const revision of candidates) {
  const snapshot = new Set(execFileSync('git', ['ls-tree', '-r', '--name-only', revision], { encoding: 'utf8' }).trim().split('\n'))
  revisions[revision] = changed.map(path => {
    if (!snapshot.has(path)) return { path, result: 'absent' }
    const git = execFileSync('git', ['show', revision + ':' + path], { maxBuffer: 16 * 1024 * 1024 })
    const expected = old.hashes[path]
    return { path, result: !expected ? 'no-reference-hash' : digest(git) === expected ? 'match' : 'byte-difference' }
  })
}
await save('historical-snapshot.json', { revisions, source: 'portfolio-11/data/git-before.json', gitObjectBytesMayDifferFromWorkingTreeLineEndings: true, cwd: process.cwd() })

