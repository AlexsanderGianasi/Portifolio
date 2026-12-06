export const journeyGesture = { wheelGap: 190, wheelTailGap: 310, wheelThreshold: 9, swipeThreshold: 36 }

type Direction = -1 | 1
const interactive = 'input, textarea, select, [contenteditable], [role="slider"], [role="listbox"], [role="menu"], details[open], dialog, [popover], [data-journey-calibration]'
const directionOf = (delta: number): Direction => delta < 0 ? -1 : 1

export function bindJourneyGestures(
  stage: HTMLElement,
  state: () => { current: number; last: number; busy: boolean; frame: HTMLElement; compact: boolean } | null,
  navigate: (chapter: number) => void,
) {
  let lastWheel = -Infinity
  let wheelDirection: Direction = 1
  let lastDelta = 0
  let distance = 0
  let consumed = false
  let touch: { x: number; y: number; top: number; max: number; direction: Direction | null } | null = null

  const overlay = CSS.supports('selector(:popover-open)') ? 'dialog[open], [popover]:popover-open' : 'dialog[open]'
  const available = (target: EventTarget | null) => target instanceof Element
    && !target.closest(interactive)
    && !document.querySelector(overlay)

  const canRead = (frame: HTMLElement, direction: Direction, top = frame.scrollTop, max = frame.scrollHeight - frame.clientHeight) =>
    direction > 0 ? top < max - 2 : top > 2

  const wheel = (event: WheelEvent) => {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || !available(event.target)) return
    const view = state()
    if (!view) return
    const direction = directionOf(event.deltaY)
    const now = event.timeStamp
    const gap = now - lastWheel
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1
    const delta = Math.abs(event.deltaY) * unit
    const residual = consumed && direction === wheelDirection && gap <= journeyGesture.wheelTailGap && delta <= lastDelta * 1.3
    if (gap > journeyGesture.wheelGap && !residual) {
      consumed = false
      distance = 0
    }
    if (direction !== wheelDirection) distance = 0
    lastWheel = now
    wheelDirection = direction
    lastDelta = delta
    if (view.busy || consumed) {
      consumed = true
      event.preventDefault()
      return
    }
    if (view.compact && canRead(view.frame, direction)) return
    const next = view.current + direction
    if (next < 0 || next > view.last) return
    event.preventDefault()
    distance += delta
    if (distance >= journeyGesture.wheelThreshold) {
      consumed = true
      navigate(next)
    }
  }

  const key = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || !available(event.target)) return
    if (event.target instanceof Element && event.target.closest('summary, [role="tab"], button[aria-haspopup]')) return
    const view = state()
    if (!view) return
    let next: number
    switch (event.key) {
      case 'ArrowDown': case 'PageDown': next = view.current + 1; break
      case 'ArrowUp': case 'PageUp': next = view.current - 1; break
      case 'Home': next = 0; break
      case 'End': next = view.last; break
      default: return
    }
    if (view.busy) {
      event.preventDefault()
      return
    }
    if (next === view.current || next < 0 || next > view.last) return
    if (view.compact && event.key !== 'Home' && event.key !== 'End' && canRead(view.frame, directionOf(next - view.current))) return
    event.preventDefault()
    if (!event.repeat) navigate(next)
  }

  const startTouch = (event: TouchEvent) => {
    const view = state()
    const point = event.touches[0]
    touch = view && event.touches.length === 1 && available(event.target)
      ? { x: point.clientX, y: point.clientY, top: view.frame.scrollTop, max: view.frame.scrollHeight - view.frame.clientHeight, direction: null }
      : null
  }

  const moveTouch = (event: TouchEvent) => {
    if (!touch || event.touches.length !== 1) return
    const view = state()
    if (!view) return
    const point = event.touches[0]
    const delta = touch.y - point.clientY
    if (Math.abs(point.clientX - touch.x) >= Math.abs(delta) || Math.abs(delta) < 8) return
    const direction = directionOf(delta)
    if (view.busy) {
      if (event.cancelable) event.preventDefault()
      touch = null
      return
    }
    if (view.current + direction < 0 || view.current + direction > view.last
      || (view.compact && canRead(view.frame, direction, touch.top, touch.max))) {
      touch = null
      return
    }
    if (!event.cancelable) { touch = null; return }
    touch.direction = direction
    event.preventDefault()
  }

  const endTouch = (event: TouchEvent) => {
    const view = state()
    if (touch?.direction && view && !view.busy
      && (touch.y - event.changedTouches[0].clientY) * touch.direction >= journeyGesture.swipeThreshold) {
      if (event.cancelable) event.preventDefault()
      navigate(view.current + touch.direction)
    }
    touch = null
  }
  const cancelTouch = () => { touch = null }

  window.addEventListener('wheel', wheel, { passive: false })
  window.addEventListener('keydown', key)
  stage.addEventListener('touchstart', startTouch, { passive: true })
  stage.addEventListener('touchmove', moveTouch, { passive: false })
  stage.addEventListener('touchend', endTouch, { passive: false })
  stage.addEventListener('touchcancel', cancelTouch)
  return () => {
    window.removeEventListener('wheel', wheel)
    window.removeEventListener('keydown', key)
    stage.removeEventListener('touchstart', startTouch)
    stage.removeEventListener('touchmove', moveTouch)
    stage.removeEventListener('touchend', endTouch)
    stage.removeEventListener('touchcancel', cancelTouch)
  }
}
