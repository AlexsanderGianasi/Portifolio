import { flushSync } from 'react-dom'

let current: ViewTransition | undefined
let revision = 0

export function transitionResults(update: () => void) {
  const root = document.documentElement
  const request = ++revision
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches || current) {
    current?.skipTransition()
    update()
    return
  }
  root.setAttribute('data-results-transition', '')
  const transition = document.startViewTransition(() => {
    if (request === revision) flushSync(update)
  })
  current = transition
  void transition.ready.catch(() => {})
  void transition.finished.catch(() => {}).finally(() => {
    root.removeAttribute('data-results-transition')
    current = undefined
  })
}
