import { renderToString } from 'react-dom/server'
import { App } from './App'
import { loadRouteScreen } from './route-screens'
import { heroPortrait, links, portrait } from './content'
import { projects } from './portfolio-projects'
import { OdontoFlow } from '../projects/odontoflow/OdontoFlow'
import type { Locale } from './content'
import type { PortfolioPage } from './site-metadata'
import { profile } from './profile'

export { escapeHtml, expandedRoutes, getSiteMetadata, portfolioHref, portfolioPages, siteMetadata } from './site-metadata'
export { routeScreenEntry } from './route-screens'

export async function render(locale: Locale, page: PortfolioPage, slug?: string) {
  const screens = await loadRouteScreen(page) ?? {}
  return renderToString(<App locale={locale} page={page} slug={slug} screens={screens} />)
}

export function renderDemos() {
  return [
    { path: 'projects/odontoflow/index.html', html: renderToString(<OdontoFlow />) },
  ]
}

export const staticAssets = [portrait.src, heroPortrait.src, links.resume, ...projects.flatMap(({ image, gallery }) => [
  ...(image ? [image.src] : []), ...(gallery ?? []).map((item) => item.src),
])]
export { projects }
export const shareImage = portrait

export const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.fullName,
  sameAs: [links.github, links.linkedin, links.instagram],
}
