import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { escapeHtml, siteMetadata } from './src/site-metadata.ts'

const projects = new URL('./projects/', import.meta.url)
const projectPages = readdirSync(projects, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(new URL(`${entry.name}/index.html`, projects)))
  .map(({ name }) => [name, fileURLToPath(new URL(`${name}/index.html`, projects))])
const mainPages = { pt: fileURLToPath(new URL('./index.html', import.meta.url)), en: fileURLToPath(new URL('./en.html', import.meta.url)) }
const normalizePath = (path: string) => path.replaceAll('\\', '/')

export default defineConfig({
  base: './',
  server: { proxy: { '/projects/padaria': 'http://127.0.0.1:3001' } },
  plugins: [{
    name: 'portfolio-head',
    transformIndexHtml(html, { filename }) {
      const path = normalizePath(filename)
      const locale = path === normalizePath(mainPages.en) ? 'en' : path === normalizePath(mainPages.pt) ? 'pt' : null
      if (!locale) return html
      const metadata = siteMetadata[locale]
      return html
        .replace('__PORTFOLIO_TITLE__', () => escapeHtml(metadata.title))
        .replace('__PORTFOLIO_DESCRIPTION__', () => escapeHtml(metadata.description))
    },
  }],
  build: {
    rolldownOptions: { input: { ...mainPages, ...Object.fromEntries(projectPages) } },
  },
})
