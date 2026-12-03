const nativeWheelTarget = 'input, textarea, select, [contenteditable], dialog, .logo-loop-viewport'

function hasNativeWheelTarget(event: WheelEvent) {
  for (const element of event.composedPath()) {
    if (!(element instanceof HTMLElement) || element === document.body) continue
    if (element.matches(nativeWheelTarget)) return true
    if (element.scrollHeight > element.clientHeight && /auto|scroll|overlay/.test(getComputedStyle(element).overflowY)) return true
  }
  return false
}

export function bindSmoothWheel(preference: MediaQueryList) {
  const mouse = matchMedia('(hover: hover) and (pointer: fine)')
  const interruption = ['keydown', 'pointerdown', 'touchstart', 'focusin', 'hashchange', 'popstate', 'visibilitychange']
  let frame = 0
  let from = 0
  let target = 0
  let applied = 0
  let previousTime = 0

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }

  function step(time: number) {
    if (preference.matches || document.hidden || Math.abs(window.scrollY - applied) > 2) {
      stop()
      return
    }
    const fraction = 1 - Math.exp(-Math.max(1, time - previousTime) / 48)
    previousTime = time
    from += (target - from) * fraction
    if (Math.abs(target - from) <= 1) {
      window.scrollTo({ top: target, behavior: 'instant' })
      stop()
      return
    }
    window.scrollTo({ top: from, behavior: 'instant' })
    applied = window.scrollY
    frame = requestAnimationFrame(step)
  }

  function wheel(event: WheelEvent) {
    const { deltaMode, deltaX, deltaY } = event
    // Keep small or fractional pixel deltas and touch momentum native.
    const discrete = deltaMode === WheelEvent.DOM_DELTA_LINE ||
      (deltaMode === WheelEvent.DOM_DELTA_PIXEL && Math.abs(deltaY) >= 60 && Number.isInteger(deltaY))
    if (!mouse.matches || preference.matches || !event.cancelable || event.defaultPrevented ||
        !discrete || !deltaY || Math.abs(deltaX) >= Math.abs(deltaY) || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || hasNativeWheelTarget(event)) {
      stop()
      return
    }
    const y = window.scrollY
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    const distance = deltaMode === WheelEvent.DOM_DELTA_LINE ? deltaY * 18 : deltaY
    const continuing = frame && Math.abs(y - applied) <= 2 && (target - y) * distance > 0
    const destination = Math.min(max, Math.max(0, (continuing ? target : y) + distance))
    if (destination === y) {
      stop()
      return
    }
    event.preventDefault()
    if (!continuing) {
      stop()
      from = applied = y
      previousTime = performance.now()
    }
    target = destination
    if (!frame) frame = requestAnimationFrame(step)
  }

  window.addEventListener('wheel', wheel, { passive: false })
  for (const event of interruption) window.addEventListener(event, stop, { capture: true, passive: true })
  preference.addEventListener('change', stop)
  mouse.addEventListener('change', stop)
  return () => {
    stop()
    window.removeEventListener('wheel', wheel)
    for (const event of interruption) window.removeEventListener(event, stop, true)
    preference.removeEventListener('change', stop)
    mouse.removeEventListener('change', stop)
  }
}
