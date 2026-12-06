// From Uiverse.io by andrew-demchenk0 - https://uiverse.io/andrew-demchenk0/hot-bird-10
// MIT License, Copyright (c) https://nextjs.org/learn?utm_source=next-site&utm_medium=homepage-cta&utm_campaign=home

import { useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'
import type { Copy } from './content'
import { defaultTheme, getTheme, setTheme, subscribeTheme } from './theme'
import './theme-switcher.css'

const options = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
] as const

export function ThemeSwitcher({ labels }: { labels: Copy['theme'] }) {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, defaultTheme)

  return (
    <div className="portfolio-theme-switcher" role="radiogroup" aria-label={labels.label}
      aria-description={theme === 'system' ? labels.system : undefined}>
      {options.map(({ value, icon: Icon }) => (
        <label className="portfolio-theme-option" key={value} title={labels[value]}>
          <input type="radio" name="portfolio-theme" value={value} autoComplete="off" checked={theme === value}
            aria-label={labels[value]} onChange={() => setTheme(value)} />
          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
        </label>
      ))}
    </div>
  )
}

export function ThemeSystemReset({ label }: { label: string }) {
  return <button type="button" className="portfolio-theme-reset" onClick={() => setTheme('system')}>{label}</button>
}
