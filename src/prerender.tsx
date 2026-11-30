import { renderToString } from 'react-dom/server'
import { App } from './App'
import { heroPortrait, links, portrait } from './content'
import { projects } from './portfolio-projects'
import { DemoWebsite } from './demos/DemoWebsite'
import { SmartAgenda } from './demos/SmartAgenda'
import { demoSites } from './demos/data'
import type { Locale } from './content'

export { escapeHtml, siteMetadata } from './site-metadata'

export function render(locale: Locale) {
  return renderToString(<App locale={locale} />)
}

export function renderDemos() {
  return [
    ...demoSites.map((site) => ({ slug: site.slug, html: renderToString(<DemoWebsite site={site} locale="pt" />) })),
    { slug: 'smart-agenda', html: renderToString(<SmartAgenda locale="pt" />) },
  ]
}

export const staticAssets = [portrait.src, heroPortrait.src, links.resume, ...projects.map(({ image }) => image.src)]
export const shareImage = portrait

export const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Alexsander Gianasi',
  sameAs: [links.github, links.linkedin, links.instagram],
}
