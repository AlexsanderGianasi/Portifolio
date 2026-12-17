import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/plus-jakarta-sans/wght.css'
import { App } from './App'
import { loadRouteScreen } from './route-screens'
import type { RouteScreens } from './route-screens'
import { portfolioHref } from './site-metadata'
import type { PortfolioPage } from './site-metadata'
import { markStartup } from './startup-timing'
import './design-tokens.css'
import './styles.css'
import './premium.css'
import './motion.css'
import './loading-screen.css'
import './logo-loop.css'
import './scroll-reveal.css'
import './variable-proximity.css'
import './project-presentation.css'
import './project-case.css'
import './services-store.css'
import './journey.css'
import './portfolio-mascot.css'

markStartup?.('entry')
const root = document.getElementById('root')
const locale = document.documentElement.lang === 'en' ? 'en' : 'pt'
markStartup?.('locale-ready')
const page = (document.body.dataset.page ?? 'home') as PortfolioPage
const fragment = window.location.hash
const movedSections = ['#services', '#plans', '#process', '#faq']

if (page === 'services') document.documentElement.removeAttribute('data-portfolio-loading')

if (page === 'home' && !fragment) {
  try {
    if (!sessionStorage.getItem('portfolio-intro')) {
      document.documentElement.setAttribute('data-home-entry', '')
      sessionStorage.setItem('portfolio-intro', 'seen')
    }
  } catch {
    // The hero stays visible when browser storage is unavailable.
  }
}

if (page === 'home' && movedSections.includes(fragment)) {
  window.location.replace(portfolioHref('services', locale) + fragment)
} else if (root) {
  const mount = (screens: RouteScreens) => {
    markStartup?.('route-ready')
    const app = <App locale={locale} page={page} slug={document.body.dataset.slug} screens={screens} />
    if (root.dataset.prerendered) {
      markStartup?.('hydrate-call')
      hydrateRoot(root, app)
      markStartup?.('hydrate-return')
    } else createRoot(root).render(app)
  }
  markStartup?.('route-start')
  const screen = loadRouteScreen(page)
  if (screen) void screen.then(mount).catch(() => window.dispatchEvent(new Event('portfolio:asset-error')))
  else mount({})
}
