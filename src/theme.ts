const storageKey = 'alex-gianasi-theme'
const darkColor = '#0b0b14'
const lightColor = '#f7f7fc'
const themeChange = 'portfolio:theme-change'

export const themeInitScript = `try {
  const choice = localStorage.getItem('${storageKey}')
  if (choice === 'dark' || (!choice && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.dataset.theme = 'dark'
    document.querySelector('meta[name="theme-color"]').content = '${darkColor}'
  }
} catch {}`

export function setTheme(theme: 'light' | 'dark') {
  const root = document.documentElement
  const dark = theme === 'dark'
  if (dark) root.dataset.theme = 'dark'
  else delete root.dataset.theme
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', dark ? darkColor : lightColor)

  try {
    localStorage.setItem(storageKey, theme)
  } catch {
    // Keep the selected theme for this page when storage is unavailable.
  }
  window.dispatchEvent(new Event(themeChange))
}

export function subscribeTheme(callback: () => void) {
  const preference = matchMedia('(prefers-color-scheme: dark)')
  const systemChanged = (event: MediaQueryListEvent) => {
    try {
      if (localStorage.getItem(storageKey)) return
    } catch {
      // Follow the system preference when storage is unavailable.
    }
    if (event.matches) document.documentElement.dataset.theme = 'dark'
    else delete document.documentElement.dataset.theme
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', event.matches ? darkColor : lightColor)
    callback()
  }
  window.addEventListener(themeChange, callback)
  preference.addEventListener('change', systemChanged)
  return () => {
    window.removeEventListener(themeChange, callback)
    preference.removeEventListener('change', systemChanged)
  }
}

export const themeIsDark = () => document.documentElement.dataset.theme === 'dark'
export const serverThemeIsDark = () => false
