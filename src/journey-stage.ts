import { journeyTimeline } from './journey-content'
import { bindJourneyCalibration } from './journey-calibration'
import { bindJourneyGestures } from './journey-gestures'
import { clamp, journeyCamera, journeyMotion, journeyPlanes, journeyProjectedPlane, journeyProjectedScene } from './journey-spatial'

const motionQuery = '(min-width: 20rem) and (min-height: 34rem) and (prefers-reduced-motion: no-preference)'
const readingKey = 'portfolio-journey-reading'

type Passage = {
  from: number
  to: number
  start: number | null
  duration: number
  anchor: number
  history: 'push' | 'replace'
  focus: boolean
}

function setVariables(element: HTMLElement, values: Record<string, string | number>) {
  for (const [name, value] of Object.entries(values)) element.style.setProperty(name, String(value))
}

export function bindJourneyStage(body: HTMLElement, schedule: () => void) {
  const track = body.closest<HTMLElement>('[data-journey-track]')
  const stage = body.closest<HTMLElement>('[data-journey-stage]')
  const button = body.querySelector<HTMLButtonElement>('[data-journey-reading]')
  const previous = body.querySelector<HTMLButtonElement>('[data-journey-step="-1"]')
  const next = body.querySelector<HTMLButtonElement>('[data-journey-step="1"]')
  const chapters = body.querySelector<HTMLElement>('.journey-chapters')
  if (!track || !stage || !button || !previous || !next || !chapters) return

  const frames = Array.from(stage.querySelectorAll<HTMLElement>('[data-journey-frame]'))
  const planes = Array.from(stage.querySelectorAll<HTMLElement>('[data-journey-plane]'))
  const markers = Array.from(track.querySelectorAll<HTMLElement>('[data-journey-marker]'))
  const links = Array.from(stage.querySelectorAll<HTMLAnchorElement>('[data-journey-link]'))
  const last = frames.length - 1
  if (frames.length !== journeyTimeline.length || frames.length !== markers.length || planes.length !== journeyPlanes.length) return

  const compatible = matchMedia(motionQuery)
  const wide = matchMedia('(min-width: 68rem) and (min-height: 43rem)')
  let reading = false
  try { reading = localStorage.getItem(readingKey) === 'true' } catch { /* Storage may be unavailable. */ }
  let enabled = false
  let initial = true
  let current = 0
  let passage: Passage | null = null
  let sample: { from: number; to: number; progress: number } | null = null
  let visible: number[] = []
  let distances: number[] = []
  let textCenters: number[] = []
  let viewport = { width: 0, height: 0, contentWidth: 0, compact: false }
  let origin = 0
  let priorScroll = Number.NaN
  let visualProgress = 0
  let lastPaint = ''
  let restoreChapter = false
  let assetTimer = 0

  const requested = () => frames.findIndex((frame) => '#' + frame.dataset.journeyFrame === location.hash)
  const seek = (index: number) => {
    window.scrollTo({ top: Math.max(0, origin + distances[index]), behavior: 'instant' })
    priorScroll = window.scrollY
  }
  const prepare = (index: number) => Array.from(frames[index]?.querySelectorAll<HTMLImageElement>('img') ?? [])
    .map((image) => {
      if (image.loading === 'lazy') image.loading = 'eager'
      return image
    })

  const updateNavigation = () => {
    const destination = passage ? journeyTimeline[passage.to].id : undefined
    for (const link of links) link.toggleAttribute('data-journey-target', link.dataset.journeyLink === destination)
    previous.disabled = Boolean(passage) || current === 0
    next.disabled = Boolean(passage)
    const label = current === last ? next.dataset.footerLabel : next.dataset.nextLabel
    if (label) {
      next.setAttribute('aria-label', label)
      next.title = label
    }
    if (destination) stage.dataset.journeyTarget = destination
    else delete stage.dataset.journeyTarget
  }

  const stopPassage = () => {
    window.clearTimeout(assetTimer)
    passage = null
    sample = null
    updateNavigation()
  }

  const settle = (index: number) => {
    current = index
    stopPassage()
    prepare(index - 1)
    prepare(index)
    prepare(index + 1)
  }

  const writeHistory = (index: number, method: Passage['history']) => {
    const hash = '#' + journeyTimeline[index].id
    if (location.hash !== hash) {
      const url = new URL(location.href)
      url.hash = hash
      if (method === 'push') history.pushState(history.state, '', url)
      else history.replaceState(history.state, '', url)
    }
  }

  const navigate = (index: number, method: Passage['history'] = 'replace', focus = false) => {
    if (!enabled || !distances.length || index < 0 || index > last) return
    if (index === current && !passage && !sample && method !== 'push') return
    if (passage && method !== 'push') return
    if (passage || index === current) {
      settle(index)
      seek(index)
      writeHistory(index, method)
      paint(index, index, 0, false)
      if (focus) frames[index].focus({ preventScroll: true })
      schedule()
      return
    }
    sample = null
    seek(current)
    frames[index].scrollTop = 0
    const duration = journeyTimeline[Math.max(current, index)].duration ?? journeyMotion.duration
    const movement: Passage = { from: current, to: index, start: null, duration, anchor: window.scrollY, history: method, focus }
    passage = movement
    const images = prepare(index)
    prepare(index + 1)
    prepare(index - 1)
    updateNavigation()
    const start = () => {
      if (passage !== movement || movement.start !== null) return
      window.clearTimeout(assetTimer)
      movement.start = performance.now()
      schedule()
    }
    if (images.every((image) => image.complete && image.naturalWidth)) start()
    else {
      assetTimer = window.setTimeout(start, journeyMotion.assetWait)
      void Promise.allSettled(images.map((image) => image.decode())).then(start)
      schedule()
    }
  }

  const readFooter = () => document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const enterMode = (nextMode: boolean, preserve: boolean) => {
    enabled = nextMode
    stopPassage()
    track.toggleAttribute('data-cinematic', nextMode)
    track.toggleAttribute('data-journey-compact', nextMode && !wide.matches)
    stage.removeAttribute('data-journey-passing')
    frames.forEach((frame, index) => {
      const id = journeyTimeline[index].id
      if (nextMode) {
        frame.removeAttribute('id')
        markers[index].id = id
        markers[index].tabIndex = -1
      } else {
        frame.id = id
        markers[index].removeAttribute('id')
        markers[index].removeAttribute('tabindex')
        frame.removeAttribute('data-journey-visible')
        frame.removeAttribute('data-journey-active')
        frame.inert = false
      }
    })
    distances = []
    visible = []
    lastPaint = ''
    priorScroll = window.scrollY
    if (preserve && (nextMode || current > 0)) {
      const target = nextMode ? markers[current] : frames[current]
      target.scrollIntoView({ behavior: 'instant' })
      priorScroll = window.scrollY
    }
    if (nextMode) settle(current)
  }

  const gestureState = () => {
    if (!enabled || !distances.length || sample || document.hidden) return null
    const scroll = window.scrollY
    if (scroll < origin - 100 || scroll > origin + distances[last] + 2) return null
    return { current, last, busy: Boolean(passage), frame: frames[current], compact: !wide.matches }
  }
  const unbindGestures = bindJourneyGestures(stage, gestureState, (index) => navigate(index, 'replace', true))

  const toggle = () => {
    reading = !reading
    try { localStorage.setItem(readingKey, String(reading)) } catch { /* Keep the session preference. */ }
    schedule()
  }
  const click = (event: MouseEvent) => {
    if (!enabled || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (!(event.target instanceof Element)) return
    const step = event.target.closest<HTMLElement>('[data-journey-step]')
    if (step) {
      if (!passage) {
        const index = current + Number(step.dataset.journeyStep)
        if (index > last) readFooter()
        else navigate(index, 'replace', true)
      }
      return
    }
    const link = event.target.closest<HTMLAnchorElement>('a[href*="#"]')
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname) return
    const index = markers.findIndex((marker) => '#' + marker.id === link.hash)
    if (index < 0) return
    event.preventDefault()
    navigate(index, 'push', link.closest('[data-journey-frame], .journey-mobile-index') !== null)
  }
  const restore = () => {
    restoreChapter = enabled
    schedule()
  }
  const onLayout = () => { distances = []; lastPaint = ''; schedule() }
  button.addEventListener('click', toggle)
  stage.addEventListener('click', click)
  window.addEventListener('popstate', restore)
  compatible.addEventListener('change', onLayout)
  wide.addEventListener('change', onLayout)

  const calibration = import.meta.env.DEV ? bindJourneyCalibration(track, (from, progress) => {
    if (!enabled || distances[from + 1] === undefined) return
    stopPassage()
    seek(from)
    current = from
    sample = { from, to: from + 1, progress }
    prepare(from)
    prepare(from + 1)
    schedule()
  }) : undefined

  const paint = (from: number, to: number, progress: number, moving: boolean) => {
    const key = `${from}:${to}:${progress}:${moving}`
    if (key === lastPaint) return
    lastPaint = key
    const first = Math.min(from, to)
    const second = Math.max(from, to)
    const position = from > to ? 1 - progress : progress
    const camera = journeyCamera(journeyTimeline[first], journeyTimeline[second], position, viewport)
    const nextVisible = moving && from !== to ? [first, second] : [current]
    visualProgress = (from + (to - from) * progress) / last

    if ((moving || !nextVisible.includes(current)) && frames.some((frame) => frame.contains(document.activeElement))) {
      button.focus({ preventScroll: true })
    }
    stage.toggleAttribute('data-journey-passing', moving)
    for (const index of visible) if (!nextVisible.includes(index)) frames[index].removeAttribute('data-journey-visible')
    if (visible.length !== nextVisible.length || !nextVisible.every((index) => visible.includes(index))) {
      frames.forEach((frame, index) => {
        const active = index === current && !moving
        frame.inert = !active
        frame.toggleAttribute('data-journey-active', active)
      })
    }
    visible = nextVisible

    for (const index of nextVisible) {
      const frame = frames[index]
      const incoming = index !== first
      const textSpan = textCenters[incoming ? first : second] - textCenters[index]
      const scene = journeyProjectedScene(journeyTimeline[index], camera, position, incoming, viewport, textSpan)
      frame.setAttribute('data-journey-visible', '')
      setVariables(frame, {
        '--scene-z': `${scene.depth}px`, '--scene-x': `${scene.artX}px`, '--scene-y': `${scene.artY}px`,
        '--scene-pitch': `${scene.artPitch}deg`, '--scene-yaw': `${scene.artYaw}deg`, '--scene-roll': `${scene.artRoll}deg`,
        '--scene-softness': `${scene.soft}px`, '--scene-art-alpha': scene.artAlpha, '--scene-mask': `${scene.artMask}%`,
        '--scene-text': scene.text, '--scene-prose': scene.prose, '--scene-cards': scene.cards, '--scene-word-direction': scene.wordY,
        '--scene-text-x': `${scene.textX}px`, '--scene-text-y': `${scene.textY}px`, '--scene-text-z': `${scene.textZ}px`,
        '--journey-step-progress': moving ? scene.prose : 1,
      })
    }
    setVariables(stage, {
      '--camera-focal': `${camera.focal}px`,
      '--camera-perspective-x': `${camera.yaw * 4}px`,
      '--camera-yaw': `${camera.yaw}deg`, '--camera-pitch': `${camera.pitch}deg`,
      '--stage-velocity': moving ? Math.sin(Math.PI * progress) : 0,
    })
    planes.forEach((plane, index) => {
      const projected = journeyProjectedPlane(journeyPlanes[index], camera)
      setVariables(plane, {
        '--plane-x': `${projected.x}px`, '--plane-y': `${projected.y}px`, '--plane-z': `${projected.z}px`,
        '--plane-opacity': projected.opacity,
      })
    })
    calibration?.update([
      `Chapter ${journeyTimeline[current].id} · ${Math.round(visualProgress * 100)}%`,
      `Transition ${Math.round(progress * 100)}% · ${passage?.duration ?? journeyMotion.duration}ms`,
      `Camera X ${camera.x.toFixed(0)} / Y ${camera.y.toFixed(0)} / Z ${camera.z.toFixed(0)}`,
      `Focal ${camera.focal}px · yaw ${camera.yaw.toFixed(1)}°`,
      ...nextVisible.map((index) => {
        const frame = frames[index]
        const image = frame.querySelector<HTMLImageElement>('figure img')
        const read = (property: string) => parseFloat(frame.style.getPropertyValue(property)).toFixed(1)
        const asset = image ? image.complete && image.naturalWidth ? 'ready' : 'pending' : 'none'
        return `${journeyTimeline[index].id} · Z ${read('--scene-z')}, blur ${read('--scene-softness')} · words ${read('--scene-text')} · image ${asset}`
      }),
    ])
  }

  return {
    invalidate() { distances = []; lastPaint = '' },
    dispose() {
      if (enabled) enterMode(false, false)
      button.hidden = true
      button.removeEventListener('click', toggle)
      stage.removeEventListener('click', click)
      window.removeEventListener('popstate', restore)
      compatible.removeEventListener('change', onLayout)
      wide.removeEventListener('change', onLayout)
      unbindGestures()
      calibration?.dispose()
    },
    update(scroll: number, header: number, readingChapter: number) {
      const nextMode = compatible.matches && !reading
      const alignCompact = initial && nextMode && !wide.matches && scroll === 0 && !location.hash
      button.hidden = !compatible.matches
      const pressed = String(!nextMode)
      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed)
      if (nextMode !== enabled) {
        const onTrack = stage.getBoundingClientRect().bottom > header
        if (nextMode) current = Math.max(0, initial && location.hash ? requested() : readingChapter + 1)
        enterMode(nextMode, onTrack && (!initial || Boolean(location.hash)))
        scroll = window.scrollY
      }
      initial = false
      if (!enabled) return null
      track.toggleAttribute('data-journey-compact', !wide.matches)
      if (!distances.length) {
        origin = track.getBoundingClientRect().top + scroll - header
        distances = markers.map(({ offsetTop }) => offsetTop)
        viewport = { width: stage.clientWidth, height: stage.clientHeight, contentWidth: chapters.clientWidth, compact: !wide.matches }
        textCenters = frames.map((frame) => {
          const copy = frame.querySelector<HTMLElement>('.journey-hero-copy, .journey-chapter-copy')
          return copy ? copy.offsetLeft + copy.offsetWidth / 2 : viewport.contentWidth / 2
        })
      }
      if (restoreChapter) {
        restoreChapter = false
        settle(Math.max(0, requested()))
        seek(current)
        scroll = window.scrollY
      }
      if (alignCompact) {
        seek(current)
        scroll = window.scrollY
      }
      if (scroll !== priorScroll) {
        priorScroll = scroll
        if (!passage || Math.abs(scroll - passage.anchor) > 2) {
          const position = scroll - origin
          const closest = distances.findIndex((start, index) => index === last || position < (start + distances[index + 1]) / 2)
          if (passage || sample || closest !== current) settle(closest)
        }
      }
      if (sample) {
        paint(sample.from, sample.to, sample.progress, true)
      } else if (passage?.start != null) {
        const progress = clamp((performance.now() - passage.start) / passage.duration)
        if (progress < 1) {
          paint(passage.from, passage.to, progress, true)
          schedule()
          return current - 1
        }
        const finished = passage
        settle(finished.to)
        seek(current)
        writeHistory(current, finished.history)
        paint(current, current, 0, false)
        if (finished.focus && frames[current].inert === false) frames[current].focus({ preventScroll: true })
      } else {
        paint(current, current, 0, false)
      }
      return current - 1
    },
    progress() { return visualProgress },
  }
}
