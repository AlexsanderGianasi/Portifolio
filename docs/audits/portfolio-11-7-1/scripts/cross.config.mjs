import { fileURLToPath, URL } from 'node:url'
import process from 'node:process'
import { defineConfig } from '@playwright/test'
import base from '../../../../playwright.config.mjs'

const root = fileURLToPath(new URL('../../../../', import.meta.url))
const specs = ['commercial-recruiter', 'production-readiness', 'responsive-stability', 'services', 'stability-menu',
  'stability-projects', 'stability-search', 'final-corrections']
const preview = process.env.AUDIT_PREVIEW_ORIGIN
const edge = process.env.AUDIT_SUITE === 'edge'

export default defineConfig({
  ...base,
  use: { ...base.use, baseURL: preview ?? base.use.baseURL, channel: undefined },
  testDir: root + 'tests',
  testMatch: edge ? base.testMatch : specs.map(name => `**/${name}.spec.mjs`),
  webServer: preview ? undefined : { ...base.webServer, cwd: root },
  projects: edge ? [{ name: 'edge', use: { browserName: 'chromium', channel: 'msedge' } }]
    : ['chromium', 'firefox', 'webkit'].map(browserName => ({ name: browserName, use: { browserName } })),
})
