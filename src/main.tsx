import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/space-grotesk/wght.css'
import { App } from './App'
import { portfolioHref } from './site-metadata'
import './styles.css'

const root = document.getElementById('root')
const locale = document.documentElement.lang === 'en' ? 'en' : 'pt'
const page = document.body.dataset.page === 'services' ? 'services' : 'home'
const fragment = window.location.hash
const movedSections = ['#services', '#plans', '#process', '#faq']

if (page === 'home' && movedSections.includes(fragment)) {
  window.location.replace(portfolioHref('services', locale) + fragment)
} else if (root) {
  const app = <App locale={locale} page={page} />
  if (root.dataset.prerendered) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
