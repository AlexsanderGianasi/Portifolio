import type { PortfolioPage } from './site-metadata'

export type RouteScreens = {
  journey?: typeof import('./journey')
  skills?: typeof import('./skills-page')
  contact?: typeof import('./contact-page')
  services?: typeof import('./services-store')
}

function screenKey(page: PortfolioPage): keyof RouteScreens | undefined {
  if (page === 'skills-soft') return 'skills'
  if (page === 'journey' || page === 'skills' || page === 'contact' || page === 'services') return page
  return undefined
}

const screens = {
  journey: { entry: 'src/journey.tsx', load: () => import('./journey').then(journey => ({ journey })) },
  skills: { entry: 'src/skills-page.tsx', load: () => import('./skills-page').then(skills => ({ skills })) },
  contact: { entry: 'src/contact-page.tsx', load: () => import('./contact-page').then(contact => ({ contact })) },
  services: { entry: 'src/services-store.tsx', load: () => import('./services-store').then(services => ({ services })) },
} satisfies { [Key in keyof Required<RouteScreens>]: { entry: string; load: () => Promise<Required<Pick<RouteScreens, Key>>> } }

function routeScreen(page: PortfolioPage) {
  const key = screenKey(page)
  return key ? screens[key] : undefined
}

export function routeScreenEntry(page: PortfolioPage) {
  return routeScreen(page)?.entry
}

export function loadRouteScreen(page: PortfolioPage): Promise<RouteScreens> | undefined {
  return routeScreen(page)?.load()
}
