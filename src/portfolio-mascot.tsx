import { ArrowUpRight, MessageCircle, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { local } from './commercial'
import { copy, links } from './content'
import type { Locale } from './content'
import { portfolioHref } from './site-metadata'
import { markStartup } from './startup-timing'

const panelId = 'portfolio-assistant'

// The two capsule eyes, pointer-led gaze and blink come from the supplied Live Orb.
function LiveOrb() {
  const face = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const orb = face.current
    if (!orb) return
    markStartup?.('mascot-start')
    const motion = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    let idle = 0
    let x = 0
    let y = 0

    const reset = () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(idle)
      frame = 0
      orb.removeAttribute('data-looking')
      orb.style.removeProperty('--mascot-gaze-x')
      orb.style.removeProperty('--mascot-gaze-y')
    }

    const look = () => {
      frame = 0
      const { left, top, width, height } = orb.getBoundingClientRect()
      if (!width || !height) return
      const dx = x - left - width / 2
      const dy = y - top - height / 2
      const distance = Math.max(44, Math.hypot(dx, dy))
      orb.setAttribute('data-looking', '')
      orb.style.setProperty('--mascot-gaze-x', `${(dx / distance) * width * .17}px`)
      orb.style.setProperty('--mascot-gaze-y', `${(dy / distance) * height * .14}px`)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !motion.matches || document.hidden) return
      x = event.clientX
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(look)
      window.clearTimeout(idle)
      idle = window.setTimeout(reset, 3000)
    }

    const visibility = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) window.addEventListener('pointermove', onMove, { passive: true })
      else {
        window.removeEventListener('pointermove', onMove)
        reset()
      }
    })
    visibility.observe(orb)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', reset)
    motion.addEventListener('change', reset)
    markStartup?.('mascot-end')
    return () => {
      visibility.disconnect()
      reset()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', reset)
      motion.removeEventListener('change', reset)
    }
  }, [])

  return (
    <span className="portfolio-mascot__orb" ref={face} aria-hidden="true">
      <span className="portfolio-mascot__gaze">
        <span className="portfolio-mascot__eyes"><span /><span /></span>
      </span>
    </span>
  )
}

export function PortfolioMascotLauncher({ locale, docked = false }: { locale: Locale; docked?: boolean }) {
  return <button className={`portfolio-mascot__launcher${docked ? ' portfolio-mascot__launcher--docked' : ''}`} type="button" popoverTarget={panelId}
    aria-haspopup="dialog" aria-label={local('Assistente do portfólio', 'Portfolio assistant')[locale]}>
    <LiveOrb />
  </button>
}

export function PortfolioMascot({ locale }: { locale: Locale }) {
  const titleId = 'portfolio-assistant-title'
  const t = copy[locale]
  return (
    <div className="portfolio-mascot">
      <PortfolioMascotLauncher locale={locale} />
      <section className="portfolio-mascot__panel" id={panelId} popover="auto" role="dialog" aria-labelledby={titleId}
        onToggle={event => {
          if (event.newState === 'open') event.currentTarget.querySelector<HTMLButtonElement>('[popovertargetaction="hide"]')?.focus()
        }}>
        <div className="portfolio-mascot__header">
          <h2 id={titleId}>{local('Atendimento por IA em breve', 'AI assistance coming soon')[locale]}</h2>
          <button className="icon-button" type="button" popoverTarget={panelId} popoverTargetAction="hide"
            aria-label={local('Fechar assistente', 'Close assistant')[locale]} autoFocus>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p>{local('Enquanto isso, fale diretamente com Alex.', 'In the meantime, get in touch with Alex directly.')[locale]}</p>
        <div className="portfolio-mascot__actions">
          <a className="button button-primary" href={links.whatsapp} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={17} aria-hidden="true" />{t.whatsapp}
            <span className="visually-hidden"> ({t.newTab})</span>
          </a>
          <a className="text-link" href={portfolioHref('contact', locale)}>
            {local('Página de contato', 'Contact page')[locale]}<ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  )
}
