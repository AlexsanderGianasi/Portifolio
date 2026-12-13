/* global process */
import { fileURLToPath, URL } from 'node:url'
import original from '../../../../playwright.config.mjs'

const root = fileURLToPath(new URL('../../../../', import.meta.url))
const port = process.env.RESPONSIVE_DEV ? 4601 : 4602
const baseURL = 'http://127.0.0.1:' + port
const command = process.env.RESPONSIVE_DEV ? 'dev' : 'preview'
export default {
  ...original,
  outputDir: root + 'test-results/portfolio-11-2/directed',
  testDir: root + 'tests',
  use: { ...original.use, baseURL },
  webServer: { command: 'pnpm ' + command + ' --host 127.0.0.1 --port ' + port + ' --strictPort --bypass-lock', cwd: root, url: baseURL },
}
