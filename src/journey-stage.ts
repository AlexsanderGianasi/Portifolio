import { journeyTimeline } from './journey-content'

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const ease = (value: number) => value * value * (3 - 2 * value)
const motionQuery = '(min-width: 68rem) and (min-height: 43rem) and (prefers-reduced-motion: no-preference)'
const readingKey = 'portfolio-journey-reading'

export function bindJourneyStage(body: HTMLElement, schedule: () => void) {
  const track = body.closest<HTMLElement>('[data-journey-track]')
  const stage = body.closest<HTMLElement>('[data-journey-stage]')
  const button = body.querySelector<HTMLButtonElement>('[data-journey-reading]')
  if (!track || !stage || !button) return

  const frames = Array.from(stage.querySelectorAll<HTMLElement>('[data-journey-frame]'))
  const markers = Array.from(track.querySelectorAll<HTMLElement>('[data-journey-marker]'))
  if (frames.length !== journeyTimeline.length || frames.length !== markers.length) return

  const compatible = matchMedia(motionQuery)
  let reading = false
  try { reading = localStorage.getItem(readingKey) === 'true' } catch { /* Storage may be unavailable. */ }
  let enabled = false
  let initial = true
  let active = 0
  let visible: number[] = []
  let distances: number[] = []
  let origin = 0
  let lastPaint = Number.NaN
  let lastTime = 0
  let velocity = 0
  let restoreChapter = false
  const requested = () => frames.findIndex((frame) => '#' + frame.dataset.journeyFrame === location.hash)

  const setMode = (next: boolean, preserve: boolean) => {
    enabled = next
    track.toggleAttribute('data-cinematic', next)
    frames.forEach((frame, index) => {
      const id = frame.dataset.journeyFrame ?? ''
      const marker = markers[index]
      if (next) {
        frame.removeAttribute('id')
        marker.id = id
        marker.tabIndex = -1
      } else {
        frame.id = id
        marker.removeAttribute('id')
        marker.removeAttribute('tabindex')
        frame.removeAttribute('data-journey-visible')
        frame.removeAttribute('data-journey-active')
        frame.inert = false
      }
    })
    distances = []
    lastPaint = Number.NaN
    lastTime = velocity = 0
    stage.style.removeProperty('--stage-velocity')
    visible = []
    if (preserve && (next || active > 0)) {
      const target = next ? markers[active] : frames[active]
      if (target) target.scrollIntoView({ behavior: 'instant' })
    }
  }

  const prepare = (index: number) => frames[index]?.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((image) => { image.loading = 'eager' })

  const toggle = () => {
    reading = !reading
    try { localStorage.setItem(readingKey, String(reading)) } catch { /* Keep the session preference. */ }
    schedule()
  }
  const navigate = (event: MouseEvent) => {
    if (!enabled || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href*="#"]') : null
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return
    const index = markers.findIndex((marker) => '#' + marker.id === link.hash)
    if (index < 0) return
    event.preventDefault()
    if (link.hash !== location.hash) history.pushState(history.state, '', link.hash)
    markers[index].focus({ preventScroll: true })
    markers[index].scrollIntoView({ behavior: Math.abs(active - index) <= 1 ? 'smooth' : 'instant' })
    schedule()
  }
  const restore = () => {
    restoreChapter = enabled
    schedule()
  }
  button.addEventListener('click', toggle)
  stage.addEventListener('click', navigate)
  window.addEventListener('popstate', restore)
  compatible.addEventListener('change', schedule)

  return {
    invalidate() { distances = []; lastPaint = Number.NaN },
    dispose() {
      if (enabled) setMode(false, false)
      button.hidden = true
      button.removeEventListener('click', toggle)
      stage.removeEventListener('click', navigate)
      window.removeEventListener('popstate', restore)
      compatible.removeEventListener('change', schedule)
    },
    update(scroll: number, header: number, readingChapter: number) {
      const nextMode = compatible.matches && !reading
      if (button.hidden === compatible.matches) button.hidden = !compatible.matches
      const pressed = String(!nextMode)
      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed)
      if (nextMode !== enabled) {
        const onTrack = stage.getBoundingClientRect().bottom > header
        if (initial || !enabled) active = Math.max(0, initial && location.hash ? requested() : readingChapter + 1)
        setMode(nextMode, onTrack && (!initial || Boolean(location.hash)))
        scroll = window.scrollY
      }
      initial = false
      if (!enabled) return null
      if (restoreChapter) {
        restoreChapter = false
        markers[requested()]?.scrollIntoView({ behavior: 'instant' })
        scroll = window.scrollY
      }
      if (!distances.length) {
        origin = track.getBoundingClientRect().top + scroll - header
        distances = markers.map(({ offsetTop }) => offsetTop)
      }
      const head = Math.max(0, scroll - origin)
      const last = distances.length - 1
      const following = distances.findIndex((distance) => distance > head)
      const current = following < 0 ? last : following - 1
      const now = performance.now()
      const elapsed = Math.max(8, now - lastTime)
      const speed = !document.hidden && Number.isFinite(lastPaint) && elapsed < 100
        ? clamp(Math.abs(head - lastPaint) / (elapsed * 2.8))
        : 0
      const previousVelocity = velocity
      velocity = document.hidden ? 0 : Math.max(speed, velocity * Math.pow(.82, elapsed / 16))
      if (velocity < .012) velocity = 0
      if (previousVelocity !== velocity) stage.style.setProperty('--stage-velocity', velocity.toFixed(3))
      if (velocity) schedule()
      lastTime = now
      if (head === lastPaint) return active - 1
      lastPaint = head

      const interval = following < 0 ? 0 : (head - distances[current]) / (distances[following] - distances[current])
      const transition = ease(clamp((interval - .46) / .47))
      const selection = transition >= .5 ? following : current
      const nextVisible = transition > 0 && transition < 1 ? [current, following] : [selection]
      if (selection !== active && frames[active].contains(document.activeElement)) {
        button.focus({ preventScroll: true })
      }
      for (const index of visible) {
        if (!nextVisible.includes(index)) frames[index].removeAttribute('data-journey-visible')
      }
      if (!visible.length || selection !== active) {
        frames.forEach((frame, index) => {
          frame.inert = index !== selection
          frame.toggleAttribute('data-journey-active', index === selection)
        })
      }
      active = selection
      visible = nextVisible

      for (const index of visible) {
        const frame = frames[index]
        const incoming = index !== current
        const amount = incoming ? 1 - transition : transition
        const { depth, drift, artLeft } = journeyTimeline[index]
        const side = artLeft ? -1 : 1
        frame.setAttribute('data-journey-visible', '')
        frame.style.setProperty('--scene-opacity', String(1 - amount))
        frame.style.setProperty('--scene-z', `${amount * depth * (incoming ? -1 : .48)}px`)
        frame.style.setProperty('--scene-x', `${amount * drift * side * (incoming ? -112 : 88)}px`)
        frame.style.setProperty('--scene-tilt', `${amount * side * (incoming ? -13 : 9)}deg`)
        frame.style.setProperty('--scene-softness', `${Math.sin(Math.PI * amount) * 2.4}px`)
        frame.style.setProperty('--scene-text-y', `${amount * (incoming ? 34 : -22)}px`)
        frame.style.setProperty('--scene-mask', `${Math.max(0, amount - .12) * 100}%`)
      }

      const currentHue = journeyTimeline[current].hue
      const incomingHue = following < 0 ? currentHue : journeyTimeline[following].hue
      const hueDelta = (incomingHue - currentHue + 540) % 360 - 180
      stage.style.setProperty('--stage-hue', String(currentHue + hueDelta * transition))
      stage.style.setProperty('--stage-depth', String(transition * (1 - transition) * 4))
      stage.style.setProperty('--stage-advance', String(clamp(head / Math.max(1, distances[last]))))
      frames[active].style.setProperty('--journey-step-progress', String(clamp(interval / .5)))
      prepare(current)
      prepare(current + 1)
      prepare(current + 2)
      return active - 1
    },
    progress(scroll: number) {
      return clamp((scroll - origin) / Math.max(1, distances.at(-1) ?? 1))
    },
  }
}
