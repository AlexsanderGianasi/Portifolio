import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { escapeHtml, getSiteMetadata, portfolioPages } from './src/site-metadata.ts'
import type { PortfolioPage } from './src/site-metadata.ts'
import { clinic } from './projects/odontoflow/clinic.ts'

const mainPages = (Object.keys(portfolioPages) as PortfolioPage[]).flatMap((page) => (
  (['pt', 'en'] as const).map((locale) => ({
    page, locale, path: fileURLToPath(new URL(portfolioPages[page][locale], import.meta.url)),
  }))
))
const clinicPage = fileURLToPath(new URL('./projects/odontoflow/index.html', import.meta.url))
const bakeryPage = fileURLToPath(new URL('./projects/padaria/index.html', import.meta.url))
const normalizePath = (path: string) => path.replaceAll('\\', '/')

export default defineConfig({
  appType: 'mpa',
  base: './',
  plugins: [{
    name: 'portfolio-head',
    transformIndexHtml(html, { filename }) {
      const path = normalizePath(filename)
      if (path === normalizePath(clinicPage)) return {
        html: html
          .replace('__CLINIC_NAME__', () => escapeHtml(clinic.name))
          .replace('__CLINIC_DESCRIPTION__', () => escapeHtml(clinic.description))
          .replace('__CLINIC_BACKGROUND__', () => escapeHtml(clinic.colors.background)),
        tags: [{ tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: clinic.brand.logo }, injectTo: 'head' }],
      }
      const entry = mainPages.find((item) => path === normalizePath(item.path))
      if (!entry) return html
      const metadata = getSiteMetadata(entry.page, entry.locale)
      return html
        .replace('__PORTFOLIO_TITLE__', () => escapeHtml(metadata.title))
        .replace('__PORTFOLIO_DESCRIPTION__', () => escapeHtml(metadata.description))
    },
  }],
  build: {
    rolldownOptions: { input: {
      ...Object.fromEntries(mainPages.map(({ page, locale, path }) => [`${page}-${locale}`, path])),
      padaria: bakeryPage, odontoflow: clinicPage,
    } },
  },
})
