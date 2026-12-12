import { execFileSync } from 'node:child_process'
/* global console, process */
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const cmd = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd()
const files = cmd('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0')
const paths = [...new Set(files)].filter(file => file && !file.startsWith('docs/audits/portfolio-11/')).sort()
const hashes = {}
for (const file of paths) {
  try { hashes[file] = createHash('sha256').update(await readFile(file)).digest('hex') }
  catch (error) { hashes[file] = error.code }
}
const snapshot = { head: cmd('rev-parse', 'HEAD'), branch: cmd('branch', '--show-current'), status: cmd('status', '--porcelain=v1', '--untracked-files=all', '--', '.', ':(exclude)docs/audits/portfolio-11'), hashes }
await writeFile('docs/audits/portfolio-11/data/git-' + (process.argv[2] || 'before') + '.json', JSON.stringify(snapshot, null, 2))
console.log(snapshot.head, paths.length)
