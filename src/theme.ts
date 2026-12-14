const darkColor = '#0b0b14'
const lightColor = '#f7f7fc'
const systemThemeQuery = '(prefers-color-scheme: dark)'
const storageKey = 'alex-gianasi-theme'

export type Theme = 'light' | 'system' | 'dark'

let choice: Theme | undefined
const listeners = new Set<() => void>()

export const themeInitScript = `{
  if (window.portfolioStartupTiming === true) performance.mark('portfolio:theme-start')
  let theme
  try { theme = localStorage.getItem('${storageKey}') } catch {}
  if (theme === 'dark' || (theme !== 'light' && matchMedia('${systemThemeQuery}').matches)) {
    document.documentElement.dataset.theme = 'dark'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '${darkColor}')
  }
  if (window.portfolioStartupTiming === true) performance.mark('portfolio:theme-end')
}`

export const defaultTheme = (): Theme => 'system'

export function getTheme(): Theme {
  if (choice === undefined) {
    let stored
    try { stored = localStorage.getItem(storageKey) } catch { /* Follow the system when storage is blocked. */ }
    choice = stored === 'light' || stored === 'dark' ? stored : defaultTheme()
  }
  return choice
}

function applyTheme(dark: boolean) {
  const root = document.documentElement
  if (dark) root.dataset.theme = 'dark'
  else delete root.dataset.theme
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', dark ? darkColor : lightColor)
}

export function setTheme(theme: Theme) {
  choice = theme
  try {
    if (theme === 'system') localStorage.removeItem(storageKey)
    else localStorage.setItem(storageKey, theme)
  } catch { /* Apply the choice for this page even when storage is blocked. */ }

  applyTheme(theme === 'dark' || (theme === 'system' && matchMedia(systemThemeQuery).matches))
  listeners.forEach((listener) => listener())
}

export function subscribeTheme(listener: () => void) {
  const system = matchMedia(systemThemeQuery)
  const syncSystem = () => {
    if (getTheme() !== 'system') return
    applyTheme(system.matches)
    listener()
  }
  listeners.add(listener)
  system.addEventListener('change', syncSystem)
  syncSystem()
  return () => {
    listeners.delete(listener)
    system.removeEventListener('change', syncSystem)
  }
}
