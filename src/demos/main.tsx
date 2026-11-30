import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/space-grotesk/wght.css'
import { DemoWebsite } from './DemoWebsite'
import { SmartAgenda } from './SmartAgenda'
import { demoSites } from './data'
import './styles.css'

const slug = window.location.pathname.replace(/(?:\/index\.html|\/)$|^\//g, '').split('/').at(-1)
const locale = new URLSearchParams(window.location.search).get('lang') === 'en' ? 'en' : 'pt'
const site = demoSites.find((entry) => entry.slug === slug)
const root = document.getElementById('root')
const name = site?.name ?? 'Smart Agenda'

if (root && (site || slug === 'smart-agenda')) {
  document.documentElement.lang = locale === 'en' ? 'en' : 'pt-BR'
  document.title = `${name} | ${locale === 'en' ? 'Commercial demo' : 'Demonstração comercial'}`
  const element = site ? <DemoWebsite site={site} locale={locale} /> : <SmartAgenda locale={locale} />
  if (locale === 'pt' && site && root.dataset.prerendered) hydrateRoot(root, element)
  else createRoot(root).render(element)
}
