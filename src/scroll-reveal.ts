export const scrollRevealSelector = '[data-scroll-reveal]:not([data-scroll-reveal-off] *)'

type Bounds = { top: number; bottom: number; stagger: number }

function layoutTop(element: HTMLElement) {
  let top = element.offsetTop
  for (let parent = element.offsetParent; parent instanceof HTMLElement; parent = parent.offsetParent) {
    top += parent.offsetTop + parent.clientTop
  }
  return top
}

function easeEdge(value: number, elastic: boolean) {
  const x = Math.max(0, Math.min(1, value))
  if (elastic && x >= .7 && x < 1) {
    // Cross the resting position once, with zero velocity at both ends of the rebound.
    const rebound = Math.sin(Math.PI * (x - .7) / .3)
    return 1 + .19 * rebound * rebound
  }
  const progress = elastic ? Math.min(1, x / .7) : x
  return progress * progress * (3 - 2 * progress)
}

export function createScrollReveal() {
  const visible = new Map<HTMLElement, Bounds>()
  let dirty = true

  function setVisible(element: HTMLElement, nearby: boolean) {
    if (nearby && !visible.has(element)) {
      visible.set(element, { top: 0, bottom: 0, stagger: 0 })
      dirty = true
    } else if (!nearby && visible.delete(element)) {
      element.removeAttribute('data-reveal-edge')
      element.style.removeProperty('--reveal-strength')
    }
  }

  function measure() {
    if (!dirty) return
    for (const [element, bounds] of visible) {
      bounds.top = layoutTop(element)
      bounds.bottom = bounds.top + element.offsetHeight
      const index = element.hasAttribute('data-reveal-stagger') && element.parentElement
        ? Array.prototype.indexOf.call(element.parentElement.children, element)
        : 0
      bounds.stagger = Math.min(3, index) * 20
    }
    dirty = false
  }

  function update(scroll: number, viewport: number, header: number, remaining: number, enabled: boolean) {
    const zone = Math.min(280, Math.max(125, (viewport - header) * .29))
    for (const [element, bounds] of visible) {
      const mode = element.dataset.scrollReveal
      const elastic = mode === '' || mode === 'cta'
      const fromTop = bounds.bottom - scroll - header
      const fromBottom = viewport - (bounds.top - scroll)
      const useTop = mode === 'hero' || (mode !== 'footer' && fromTop < fromBottom)
      const onScreen = fromTop > 0 && fromBottom > 0
      const atRest = (mode === 'hero' && scroll <= 2) || (mode === 'footer' && remaining <= 2)
      const progress = (useTop ? fromTop : fromBottom) / (zone + bounds.stagger)
      const strength = enabled && onScreen && !atRest ? 1 - easeEdge(progress, elastic) : 0
      if (Math.abs(strength) < .004) {
        if (element.hasAttribute('data-reveal-edge')) {
          element.removeAttribute('data-reveal-edge')
          element.style.removeProperty('--reveal-strength')
        }
        continue
      }
      const edge = useTop ? 'top' : 'bottom'
      const value = strength.toFixed(3)
      if (element.dataset.revealEdge !== edge) element.dataset.revealEdge = edge
      if (element.style.getPropertyValue('--reveal-strength') !== value) element.style.setProperty('--reveal-strength', value)
    }
  }

  return {
    setVisible,
    measure,
    invalidate: () => { dirty = true },
    update,
    clear: () => { for (const element of visible.keys()) setVisible(element, false) },
  }
}
