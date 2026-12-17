/* global URL, process */
import { copyFile, mkdir, mkdtemp, readFile, symlink, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scratch = await mkdtemp(join(tmpdir(), 'portfolio-1171-budgets-'))
const relative = 'docs/audits/portfolio-11-3/data'
const location = join(scratch, relative)
await mkdir(location, { recursive: true })
await copyFile(join(relative, 'performance-budgets.json'), join(location, 'performance-budgets.json'))
await symlink(resolve(process.argv[2] || 'dist'), join(scratch, 'dist'), 'junction')
const checker = new URL('../../portfolio-11-3/scripts/check-budgets.mjs', import.meta.url)
execFileSync(process.execPath, [fileURLToPath(checker)], { cwd: scratch, stdio: 'inherit' })
const result = await readFile(join(location, 'budget-check.json'))
await writeFile(new URL('../data/budget-check.json', import.meta.url), result)
