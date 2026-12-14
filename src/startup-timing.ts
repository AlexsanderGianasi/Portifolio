declare global {
  interface Window {
    portfolioStartupTiming?: boolean
  }
}

const enabled = typeof window !== 'undefined' && window.portfolioStartupTiming === true

export const markStartup = enabled
  ? (name: string) => { performance.mark(`portfolio:${name}`) }
  : undefined

export const startupCommitRef = markStartup
  ? (node: HTMLDivElement | null) => { if (node) markStartup('first-commit') }
  : undefined
