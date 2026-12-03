import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  use: {
    baseURL: 'http://127.0.0.1:4587',
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4587 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4587',
    reuseExistingServer: false,
  },
})
