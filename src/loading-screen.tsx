// From Uiverse.io by dovatgabriel - https://uiverse.io/dovatgabriel/tidy-walrus-92
// MIT License, Copyright (c) dovatgabriel (Gabriel)
import { useEffect, useRef } from 'react'
import type { Locale } from './content'
import { markStartup } from './startup-timing'

const loadingLabel = { pt: 'Carregando o portfólio', en: 'Loading the portfolio' }

export function ThreeBodyLoader() {
  return <div className="portfolio-three-body" aria-hidden="true">
    <div className="portfolio-three-body__dot" />
    <div className="portfolio-three-body__dot" />
    <div className="portfolio-three-body__dot" />
  </div>
}

export function LoadingScreen({ locale }: { locale: Locale }) {
  const screen = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = document.documentElement
    const dismiss = () => {
      root.removeAttribute('data-portfolio-loading')
      markStartup?.('loader-dismissed')
    }
    const hold = root.dataset.portfolioLoading === 'reload'
      ? screen.current?.getAnimations().find((animation) => animation instanceof CSSAnimation && animation.animationName === 'portfolio-loader-reload')
      : undefined

    if (!hold) {
      dismiss()
      return
    }

    let mounted = true
    const finish = () => { if (mounted) dismiss() }
    void hold.finished.then(finish, finish)
    return () => { mounted = false }
  }, [])

  return (
    <div className="portfolio-loading-screen" role="status" ref={screen}>
      <span className="visually-hidden">{loadingLabel[locale]}</span>
      <ThreeBodyLoader />
    </div>
  )
}
