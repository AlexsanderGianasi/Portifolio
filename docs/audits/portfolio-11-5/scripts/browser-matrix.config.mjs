/* global process, URL */
import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'
import base from '../../../../playwright.config.mjs'

const baseURL = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4595'
const { port } = new URL(baseURL)
export default defineConfig({
  ...base,
  testDir: fileURLToPath(new URL('../../../../tests/', import.meta.url)),
  use: { ...base.use, baseURL },
  webServer: {
    command: `pnpm preview --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
    url: baseURL,
    reuseExistingServer: true,
    cwd: fileURLToPath(new URL('../../../../', import.meta.url)),
  },
})
