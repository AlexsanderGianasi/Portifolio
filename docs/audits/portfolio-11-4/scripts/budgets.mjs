/* global URL, process */
import { copyFile, mkdir, mkdtemp, readFile, symlink, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scratch = await mkdtemp(join(tmpdir(), 'portfolio-114-budgets-'))
const prior = 'docs/audits/portfolio-11-3/data'
const location = join(scratch, prior)
await mkdir(location, { recursive: true })
await copyFile(join(prior, 'performance-budgets.json'), join(location, 'performance-budgets.json'))
await symlink(resolve('dist'), join(scratch, 'dist'), 'junction')
const checker = fileURLToPath(new URL('../../portfolio-11-3/scripts/check-budgets.mjs', import.meta.url))
let status = 0
try {
  execFileSync(process.execPath, [checker], { cwd: scratch, stdio: 'inherit' })
} catch (error) {
  if (!Number.isInteger(error.status)) throw error
  status = error.status
}
const result = await readFile(join(location, 'budget-check.json'))
const output = process.argv[2] === 'verified' ? 'budget-check-verified.json' : 'budget-check.json'
await writeFile(new URL('../data/' + output, import.meta.url), result)
process.exitCode = status
