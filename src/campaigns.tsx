import { useSyncExternalStore } from 'react'
import { ArrowUpRight } from 'lucide-react'
import type { Locale } from './content'
import { brl, local } from './commercial'

type Localized = Record<Locale, string>

type Campaign = {
  enabled: boolean
  start: string
  end: string
  title: Localized
  description: Localized
  terms: Localized
  cta: { label: Localized; href: string }
  image?: { src: string; width: number; height: number; alt: Localized }
  discount?: Localized
  offerPrice?: number
  countdown?: boolean
  relatedServices?: readonly string[]
  relatedPlans?: readonly string[]
  atmosphere?: 'violet' | 'lavender' | 'blue'
}

// Dates use ISO 8601 with São Paulo's explicit UTC offset, for example -03:00.
export const campaigns: readonly Campaign[] = []

function subscribe(callback: () => void) {
  if (!campaigns.some(({ enabled }) => enabled)) return () => {}
  const timer = window.setInterval(callback, 1000)
  return () => window.clearInterval(timer)
}

export function CampaignBanner({ locale }: { locale: Locale }) {
  const now = useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 1000) * 1000, () => 0)
  const campaign = campaigns.find(({ enabled, start, end }) => enabled && now >= Date.parse(start) && now < Date.parse(end))
  if (!campaign) return null
  const { image, title, description, terms, cta, discount, offerPrice, countdown, end } = campaign
  const seconds = Math.max(0, Math.ceil((Date.parse(end) - now) / 1000))
  const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((value) => String(value).padStart(2, '0')).join(':')
  return <section className="wrap campaign" aria-labelledby="campaign-title" data-motion-pointer="spotlight" data-atmosphere={campaign.atmosphere} data-scroll-reveal="cta" data-ambient>
    <div>
      <h2 id="campaign-title">{title[locale]}</h2><p>{description[locale]}</p>
      {discount && <strong>{discount[locale]}</strong>}
      {offerPrice && <strong>{brl(offerPrice)}</strong>}
      {countdown && <p>{local('Tempo restante', 'Time remaining')[locale]} <span aria-hidden="true">{clock}</span> <time className="visually-hidden" dateTime={end}>{new Date(end).toLocaleString(locale === 'pt' ? 'pt-BR' : 'en-US', { timeZone: 'America/Sao_Paulo' })}</time></p>}
      <p>{terms[locale]}</p>
      <a className="button" data-motion-pointer="magnetic" href={cta.href}><span className="magnetic-content">{cta.label[locale]}<ArrowUpRight size={17} /></span></a>
    </div>
    {image && <img src={image.src} width={image.width} height={image.height} alt={image.alt[locale]} loading="lazy" />}
  </section>
}
