import { renderToString } from 'react-dom/server'
import { App } from './App'
import { heroPortrait, links, portrait } from './content'
import { projects } from './portfolio-projects'
import { Bakery } from '../projects/padaria/Bakery'
import { OdontoFlow } from '../projects/odontoflow/OdontoFlow'
import type { Locale } from './content'
import type { PortfolioPage } from './site-metadata'
import { profile } from './profile'

export { escapeHtml, expandedRoutes, getSiteMetadata, portfolioHref, portfolioPages, siteMetadata } from './site-metadata'

export function render(locale: Locale, page: PortfolioPage, slug?: string) {
  return renderToString(<App locale={locale} page={page} slug={slug} />)
}

export function renderDemos() {
  return [
    { path: 'projects/padaria/index.html', html: renderToString(<Bakery />) },
    { path: 'projects/odontoflow/index.html', html: renderToString(<OdontoFlow />) },
  ]
}

export const staticAssets = [portrait.src, heroPortrait.src, links.resume, ...projects.map(({ image }) => image.src)]
export const shareImage = portrait

export const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.fullName,
  sameAs: [links.github, links.linkedin, links.instagram],
}
