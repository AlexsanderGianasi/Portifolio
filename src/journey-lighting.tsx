import { useEffect, useState, useSyncExternalStore } from 'react'
import type LightRays from './light-rays'
import { subscribeTheme } from './theme'

const darkTheme = () => document.documentElement.dataset.theme === 'dark'
const serverDarkTheme = () => false

export function JourneyLighting() {
  const [Renderer, setRenderer] = useState<typeof LightRays | null>(null)
  const dark = useSyncExternalStore(subscribeTheme, darkTheme, serverDarkTheme)

  useEffect(() => {
    let mounted = true
    void import('./light-rays').then(({ default: Component }) => {
      if (mounted) setRenderer(() => Component)
    }, () => { /* The CSS backdrop stays visible. */ })
    return () => { mounted = false }
  }, [])

  return <div className="journey-lighting" aria-hidden="true">
    <div className="journey-lighting-viewport">
      {Renderer && <Renderer raysColor={dark ? '#b782ff' : '#8050d8'} raysSpeed={.28}
        lightSpread={.58} rayDensity={1.1} raySharpness={.48} glow={.42} haze={.18}
        opacity={dark ? .58 : .46} lightMode={!dark} mouseInfluence={.05}
        intro={false} cursorShadow={false} clickPulse={false} maxDevicePixelRatio={1.25} />}
    </div>
  </div>
}
