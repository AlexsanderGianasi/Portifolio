import { useEffect, useState, useSyncExternalStore } from 'react'
import type LightRays from './light-rays'
import { subscribeTheme } from './theme'
import { markStartup } from './startup-timing'

const darkTheme = () => document.documentElement.dataset.theme === 'dark'
const serverDarkTheme = () => false
const reducedMotion = '(prefers-reduced-motion: reduce)'
const readMotion = () => matchMedia(reducedMotion).matches

function subscribeMotion(update: () => void) {
  const preference = matchMedia(reducedMotion)
  preference.addEventListener('change', update)
  return () => preference.removeEventListener('change', update)
}

export function JourneyLighting() {
  const [Renderer, setRenderer] = useState<typeof LightRays | null>(null)
  const dark = useSyncExternalStore(subscribeTheme, darkTheme, serverDarkTheme)
  const reduced = useSyncExternalStore(subscribeMotion, readMotion, serverDarkTheme)

  useEffect(() => {
    if (reduced) return
    let mounted = true
    let queued = false
    let cancel = () => {}
    const start = () => {
      if (queued || document.hidden || document.readyState !== 'complete') return
      queued = true
      const load = () => {
        if (document.hidden) {
          queued = false
          return
        }
        markStartup?.('webgl-import')
        void import('./light-rays').then(({ default: Component }) => {
          markStartup?.('webgl-module-ready')
          if (mounted) setRenderer(() => Component)
        }, () => { /* The CSS backdrop stays visible. */ })
      }
      if ('requestIdleCallback' in window) {
        const idle = requestIdleCallback(load, { timeout: 1200 })
        cancel = () => cancelIdleCallback(idle)
      } else {
        const timer = setTimeout(load, 0)
        cancel = () => clearTimeout(timer)
      }
    }
    start()
    window.addEventListener('load', start, { once: true })
    document.addEventListener('visibilitychange', start)
    return () => {
      mounted = false
      cancel()
      window.removeEventListener('load', start)
      document.removeEventListener('visibilitychange', start)
    }
  }, [reduced])

  return <div className="journey-lighting" aria-hidden="true">
    <div className="journey-lighting-viewport">
      {!reduced && Renderer && <Renderer raysColor={dark ? '#b782ff' : '#8050d8'} raysSpeed={.28}
        lightSpread={.58} rayDensity={1.1} raySharpness={.48} glow={.42} haze={.18}
        opacity={dark ? .58 : .46} lightMode={!dark} mouseInfluence={.05}
        intro={false} cursorShadow={false} clickPulse={false} maxDevicePixelRatio={1.25} />}
    </div>
  </div>
}
