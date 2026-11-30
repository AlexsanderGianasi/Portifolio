import { spawn } from 'node:child_process'
import { cp } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const directory = new URL('../projects/Projeto-Padaria/', import.meta.url)
const next = fileURLToPath(new URL('node_modules/next/dist/bin/next', directory))
const development = process.argv.includes('--dev')
const sitePrefix = development || !process.env.SITE_URL ? '' : new URL(process.env.SITE_URL).pathname.replace(/\/$/, '')
const env = { ...process.env, NEXT_PUBLIC_BAKERY_BASE_PATH: `${sitePrefix}/projects/padaria` }
const processArgs = development ? ['dev', '--port', '3001', '--hostname', '127.0.0.1'] : ['build']
const task = spawn(process.execPath, [next, ...processArgs], { cwd: directory, env, stdio: 'inherit' })
const code = await new Promise((resolve, reject) => {
  task.once('error', reject)
  task.once('exit', (status) => resolve(status ?? 1))
})
if (code !== 0) process.exit(code)
if (!development) await cp(new URL('out/', directory), new URL('../dist/projects/padaria/', import.meta.url), { recursive: true })
