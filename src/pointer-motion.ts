const targetSelector = '[data-motion-pointer]'
const settleThreshold = .003

export function bindPointerMotion(root: HTMLElement) {
  const enabled = matchMedia('(min-width: 64rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  let target: HTMLElement | null = null
  let bounds: DOMRect | null = null
  let measuredScroll = 0
  let frame = 0
  let x = 0
  let y = 0
  let targetX = 0
  let targetY = 0

  const clear = () => {
    cancelAnimationFrame(frame)
    frame = 0
    target?.removeAttribute('data-pointing')
    target?.style.removeProperty('--pointer-x')
    target?.style.removeProperty('--pointer-y')
    target = null
    bounds = null
    x = y = targetX = targetY = 0
  }

  const paint = () => {
    frame = 0
    if (!target || document.hidden || !enabled.matches) return clear()
    x += (targetX - x) * .24
    y += (targetY - y) * .24
    const settling = Math.abs(targetX - x) > settleThreshold || Math.abs(targetY - y) > settleThreshold
    if (!settling) { x = targetX; y = targetY }
    target.style.setProperty('--pointer-x', x.toFixed(3))
    target.style.setProperty('--pointer-y', y.toFixed(3))
    if (settling) frame = requestAnimationFrame(paint)
  }

  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !enabled.matches || document.hidden) return
    const hit = event.target instanceof Element ? event.target.closest<HTMLElement>(targetSelector) : null
    if (hit !== target || (hit && window.scrollY !== measuredScroll)) {
      clear()
      if (hit) {
        target = hit
        bounds = hit.getBoundingClientRect()
        measuredScroll = window.scrollY
        target.setAttribute('data-pointing', '')
      }
    }
    if (!bounds) return
    targetX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1))
    targetY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1))
    if (!frame) frame = requestAnimationFrame(paint)
  }

  root.addEventListener('pointermove', move, { passive: true })
  root.addEventListener('pointerleave', clear)
  window.addEventListener('resize', clear)
  document.addEventListener('visibilitychange', clear)
  enabled.addEventListener('change', clear)
  return () => {
    clear()
    root.removeEventListener('pointermove', move)
    root.removeEventListener('pointerleave', clear)
    window.removeEventListener('resize', clear)
    document.removeEventListener('visibilitychange', clear)
    enabled.removeEventListener('change', clear)
  }
}
