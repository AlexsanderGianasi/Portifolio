export const windowEase = 'cubic-bezier(.21,.72,.22,1)'
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function inViewport(box?: DOMRect) {
  return Boolean(box && box.bottom > 0 && box.top < innerHeight && box.width > 0)
}

const expansions = {
  project: { duration: 420, collapse: 300, isolate: 24, backdropEnd: 225, shellStart: 36, shellEnd: 300, revealStart: 180, revealEnd: 365 },
  service: { duration: 1200, collapse: 560, isolate: 65, backdropEnd: 350, shellStart: 125, shellEnd: 610, revealStart: 675, revealEnd: 1060 },
}

export function animateWindow(dialog: HTMLDialogElement, card: HTMLElement | null, opening: boolean, variant: keyof typeof expansions = 'project') {
  if (prefersReducedMotion()) return null
  const expansion = expansions[variant]
  const surface = dialog.querySelector<HTMLElement>('.project-window')
  const inner = dialog.querySelector<HTMLElement>('.project-window-inner')
  const backdrop = dialog.querySelector<HTMLElement>('.project-window-backdrop')
  const clip = inner?.parentElement
  if (!surface || !inner || !backdrop || !clip) return null
  const origin = card?.getBoundingClientRect()
  const box = surface.getBoundingClientRect()
  const face = card?.querySelector<HTMLElement>('.showcase-face:not([inert])')
  const morph = !!(origin && face && inViewport(origin))
  const duration = morph ? expansion.duration : 150
  const offset = (ms: number) => ms / expansion.duration
  const tracks: Animation[] = []
  let snapshot: HTMLElement | undefined

  function track(element: Element, frames: Keyframe[]) {
    const animation = new Animation(new KeyframeEffect(element, frames, { duration, fill: 'both' }), document.timeline)
    tracks.push(animation)
    return animation
  }

  if (morph && card && face && origin) {
    const preview = face.cloneNode(true)
    if (!(preview instanceof HTMLElement)) return null
    const layout = inner.getBoundingClientRect()
    const sourceRadius = getComputedStyle(card).borderRadius
    const targetRadius = getComputedStyle(surface).borderRadius
    const rect = (bounds: DOMRect, borderRadius: string) => ({
      left: `${bounds.left}px`, top: `${bounds.top}px`, width: `${bounds.width}px`, height: `${bounds.height}px`, borderRadius,
    })
    const source = rect(origin, sourceRadius)
    const target = rect(box, targetRadius)
    surface.style.setProperty('--project-layout-width', `${layout.width}px`)
    surface.style.setProperty('--project-layout-height', `${layout.height}px`)
    surface.setAttribute('data-project-morphing', '')

    // The active card face lives inside the shell throughout the size change.
    // The detail layout keeps its final dimensions behind the same clip.
    snapshot = document.createElement('div')
    snapshot.className = 'project-window-snapshot'
    snapshot.inert = true
    snapshot.setAttribute('aria-hidden', 'true')
    snapshot.style.setProperty('--snapshot-width', `${origin.width}px`)
    preview.querySelectorAll('.showcase-glint, .showcase-lens').forEach(element => element.remove())
    preview.querySelectorAll('img').forEach(image => { image.loading = 'eager' })
    snapshot.append(preview)
    clip.prepend(snapshot)
    const scrolledCopy = face.querySelector('.showcase-copy')
    const previewCopy = preview.querySelector('.showcase-copy')
    if (scrolledCopy && previewCopy) previewCopy.scrollTop = scrolledCopy.scrollTop

    track(surface, [
      source, { ...source, offset: offset(expansion.shellStart), easing: windowEase },
      { ...target, offset: offset(expansion.shellEnd) }, target,
    ])
    track(backdrop, [
      { opacity: 0 }, { opacity: 0, offset: offset(expansion.isolate), easing: windowEase },
      { opacity: 1, offset: offset(expansion.backdropEnd) }, { opacity: 1 },
    ])
    track(snapshot, [
      { opacity: 1 }, { opacity: 1, offset: offset(expansion.revealStart), easing: windowEase },
      { opacity: 0, offset: offset(expansion.revealEnd) }, { opacity: 0 },
    ])
    track(inner, [
      { opacity: 0 }, { opacity: 0, offset: offset(expansion.revealStart), easing: windowEase },
      { opacity: 1, offset: offset(expansion.revealEnd) }, { opacity: 1 },
    ])
    if (variant === 'service') inner.querySelectorAll('[data-service-facts]').forEach(element => track(element, [
      { opacity: 0 }, { opacity: 0, offset: offset(820), easing: windowEase }, { opacity: 1 },
    ]))
    const fillImage = preview.querySelector('.showcase-front .showcase-cover-fill')
    if (fillImage) track(fillImage, [
      { opacity: .8 }, { opacity: .8, offset: offset(expansion.shellStart), easing: windowEase },
      { opacity: .28, offset: offset(expansion.shellEnd) }, { opacity: .28 },
    ])
  } else {
    track(surface, [{ opacity: 0 }, { opacity: 1 }])
    track(backdrop, [{ opacity: 0 }, { opacity: 1 }])
  }

  function play(rate: number, position: number) {
    const now = Number(document.timeline.currentTime)
    for (const animation of tracks) {
      animation.playbackRate = rate
      animation.currentTime = position
      animation.play()
      animation.startTime = now - position / rate
    }
  }

  const reverseRate = -expansion.duration / expansion.collapse
  play(opening ? 1 : reverseRate, opening ? 0 : duration)

  return {
    get finished() { return tracks[0].finished },
    reverse() { play(reverseRate, Math.max(0, Math.min(duration, Number(tracks[0].currentTime)))) },
    finish() { tracks.forEach(animation => animation.finish()) },
    cleanup() {
      tracks.forEach(animation => animation.cancel())
      snapshot?.remove()
      surface.removeAttribute('data-project-morphing')
      surface.style.removeProperty('--project-layout-width')
      surface.style.removeProperty('--project-layout-height')
    },
  }
}
