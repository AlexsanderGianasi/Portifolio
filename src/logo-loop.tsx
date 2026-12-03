// Horizontal LogoLoop adaptation based on the React Bits source supplied with the request.
import { useEffect, useId, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'

export type LogoItem = { title: string; node: ReactNode }

type LogoLoopProps = {
  logos: readonly LogoItem[]
  ariaLabel: string
  controlsHint: string
  speed?: number
  logoHeight?: number
  gap?: number
}

export function LogoLoop({ logos, ariaLabel, controlsHint, speed = 42, logoHeight = 24, gap = 32 }: LogoLoopProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLUListElement>(null)
  const hint = useId()

  useEffect(() => {
    const region = viewport.current
    const strip = track.current
    const list = first.current
    if (!region || !strip || !list || !logos.length) return

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const millisecondsPerPixel = 1000 / speed
    let animation: Animation | undefined
    let duration = 0
    let visible = !('IntersectionObserver' in window)
    let hovering = false
    let stopped = false
    let glide = 0
    let drag: { id: number; x: number; time: number; velocity: number; startX: number; moved: boolean } | undefined

    const sync = () => {
      if (animation && visible && !document.hidden && !stopped && !hovering && !region.matches(':focus-visible') && !drag && !glide) animation.play()
      else animation?.pause()
    }

    const measure = () => {
      const time = Number(animation?.currentTime ?? 0)
      animation?.cancel()
      animation = undefined
      const distance = list.getBoundingClientRect().width
      duration = distance * millisecondsPerPixel
      if (motion.matches || duration <= 0 || typeof strip.animate !== 'function') {
        region.removeAttribute('data-loop-enabled')
        region.removeAttribute('aria-describedby')
        region.removeAttribute('aria-keyshortcuts')
        return
      }
      region.setAttribute('data-loop-enabled', '')
      region.setAttribute('aria-describedby', hint)
      region.setAttribute('aria-keyshortcuts', 'Space ArrowLeft ArrowRight')
      region.scrollLeft = 0
      animation = strip.animate(
        [{ transform: 'translateX(0)' }, { transform: `translateX(-${distance}px)` }],
        { duration, iterations: Infinity, easing: 'linear' },
      )
      animation.currentTime = time % duration
      sync()
    }

    const shift = (pixels: number) => {
      if (!animation) return
      const next = Number(animation.currentTime ?? 0) + pixels * millisecondsPerPixel
      animation.currentTime = ((next % duration) + duration) % duration
    }

    const stopGlide = () => {
      cancelAnimationFrame(glide)
      glide = 0
    }

    const enter = (event: PointerEvent) => { if (event.pointerType === 'mouse') { hovering = true; sync() } }
    const leave = () => { hovering = false; sync() }
    const down = (event: PointerEvent) => {
      if (!animation || event.button !== 0 || !event.isPrimary) return
      stopGlide()
      drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp, velocity: 0, startX: event.clientX, moved: false }
      region.setPointerCapture(event.pointerId)
      region.setAttribute('data-dragging', '')
      sync()
    }
    const move = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return
      const delta = drag.x - event.clientX
      const elapsed = Math.max(1, event.timeStamp - drag.time)
      drag.moved ||= Math.abs(drag.startX - event.clientX) > 6
      drag.x = event.clientX
      drag.time = event.timeStamp
      drag.velocity = Math.max(-1.6, Math.min(1.6, delta / elapsed))
      shift(delta)
    }
    const end = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return
      const tap = event.type === 'pointerup' && event.pointerType === 'touch' && !drag.moved
      let velocity = event.type === 'pointerup' && event.timeStamp - drag.time < 75 ? drag.velocity : 0
      drag = undefined
      region.removeAttribute('data-dragging')
      if (region.hasPointerCapture(event.pointerId)) region.releasePointerCapture(event.pointerId)
      if (tap) stopped = !stopped
      else if (!stopped && Math.abs(velocity) > .08) {
        let previous = performance.now()
        const step = (now: number) => {
          const elapsed = Math.min(32, now - previous)
          previous = now
          shift(velocity * elapsed)
          velocity *= Math.exp(-elapsed / 90)
          if (visible && !document.hidden && animation && Math.abs(velocity) > .035) glide = requestAnimationFrame(step)
          else { glide = 0; sync() }
        }
        glide = requestAnimationFrame(step)
      }
      sync()
    }

    const key = (event: KeyboardEvent) => {
      if (animation && event.key === ' ') {
        event.preventDefault()
        if (!event.repeat) stopped = !stopped
        stopGlide()
        sync()
        return
      }
      if (!animation || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
      event.preventDefault()
      shift(event.key === 'ArrowRight' ? 72 : -72)
    }

    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      region.toggleAttribute('data-in-view', visible)
      if (!visible) stopGlide()
      sync()
    }) : null
    const resize = 'ResizeObserver' in window ? new ResizeObserver(measure) : null
    observer?.observe(region)
    resize?.observe(list)
    measure()
    motion.addEventListener('change', measure)
    window.addEventListener('resize', measure)
    document.addEventListener('visibilitychange', sync)
    region.addEventListener('pointerenter', enter)
    region.addEventListener('pointerleave', leave)
    region.addEventListener('pointerdown', down)
    region.addEventListener('pointermove', move)
    region.addEventListener('pointerup', end)
    region.addEventListener('pointercancel', end)
    region.addEventListener('lostpointercapture', end)
    region.addEventListener('focus', sync)
    region.addEventListener('blur', sync)
    region.addEventListener('keydown', key)

    return () => {
      stopGlide()
      animation?.cancel()
      observer?.disconnect()
      resize?.disconnect()
      motion.removeEventListener('change', measure)
      window.removeEventListener('resize', measure)
      document.removeEventListener('visibilitychange', sync)
      region.removeEventListener('pointerenter', enter)
      region.removeEventListener('pointerleave', leave)
      region.removeEventListener('pointerdown', down)
      region.removeEventListener('pointermove', move)
      region.removeEventListener('pointerup', end)
      region.removeEventListener('pointercancel', end)
      region.removeEventListener('lostpointercapture', end)
      region.removeEventListener('focus', sync)
      region.removeEventListener('blur', sync)
      region.removeEventListener('keydown', key)
    }
  }, [hint, logos, speed])

  const css = { '--logo-loop-height': `${logoHeight}px`, '--logo-loop-gap': `${gap}px` } as CSSProperties
  return (
    <div className="logo-loop-viewport" ref={viewport} tabIndex={0} role="group" aria-label={ariaLabel} style={css}>
      <span className="visually-hidden" id={hint}>{controlsHint}</span>
      <div className="logo-loop-track" ref={track}>
        {[false, true].map((duplicate) => (
          <ul className="logo-loop-list" ref={duplicate ? undefined : first} key={String(duplicate)} aria-hidden={duplicate || undefined} role="list">
            {logos.map(({ title, node }) => <li key={title}><span className="logo-loop-icon" aria-hidden="true">{node}</span>{title}</li>)}
          </ul>
        ))}
      </div>
    </div>
  )
}
