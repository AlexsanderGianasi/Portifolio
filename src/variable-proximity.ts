// Variable Proximity from 000h by Cojeev — MIT licence
// https://cojeev.com/ui/docs/variable-proximity/

const textSelector = 'h1, h2, h3, h4, h5, h6, p, blockquote, li, dt, dd, figcaption, th, td, .footer-bottom > span'
const excluded = 'svg, [hidden], [inert], [aria-hidden="true"], .visually-hidden, a, button, input, select, textarea, label, summary, [role="button"], [role="tab"], [contenteditable], dialog'
const variableFont = /^(?:"|')?(?:Inter Variable|Plus Jakarta Sans Variable)(?:"|'|,|$)/

type Letter = {
  x: number
  y: number
  radius: number
  stroke: number
  mark: HTMLSpanElement
}

function measureLetters(target: Element, segments: Intl.Segmenter): Letter[] {
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const letters: Letter[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement
    const value = node.nodeValue
    if (!parent || !value?.trim() || parent.closest(excluded)) continue
    const font = getComputedStyle(parent)
    if (font.visibility !== 'visible' || !variableFont.test(font.fontFamily)) continue

    const size = parseFloat(font.fontSize)
    const weight = parseFloat(font.fontWeight)
    const maxWeight = font.fontFamily.includes('Plus Jakarta Sans Variable') ? 800 : 900
    const radius = Math.min(150, Math.max(55, size * 1.8))
    const strength = Math.min(maxWeight - weight, size >= 28 ? 270 : 230)
    const gradient = font.backgroundClip === 'text' && font.backgroundImage !== 'none' ? parent.getBoundingClientRect() : null
    const color = gradient ? font.color : font.webkitTextFillColor

    for (const { index, segment } of segments.segment(value)) {
      if (!segment.trim()) continue
      range.setStart(node, index)
      range.setEnd(node, index + segment.length)
      const { x, y, width, height } = range.getBoundingClientRect()
      if (!width || !height || y >= innerHeight || y + height <= 0) continue

      const mark = document.createElement('span')
      mark.textContent = segment
      mark.style.left = `${x}px`
      mark.style.top = `${y}px`
      mark.style.fontFamily = font.fontFamily
      mark.style.fontStyle = font.fontStyle
      mark.style.fontSize = font.fontSize
      mark.style.lineHeight = `${height}px`
      mark.style.color = color
      if (gradient) {
        mark.style.backgroundImage = font.backgroundImage
        mark.style.backgroundSize = `${gradient.width}px ${gradient.height}px`
        mark.style.backgroundPosition = `${gradient.left - x}px ${gradient.top - y}px`
        mark.style.backgroundRepeat = 'no-repeat'
        mark.style.backgroundClip = 'text'
        mark.style.webkitTextFillColor = 'transparent'
      }
      mark.style.setProperty('--proximity-base', String(weight))
      mark.style.setProperty('--proximity-strength', String(strength))
      letters.push({ x: x + width / 2, y: y + height / 2, radius, stroke: gradient ? 0 : size >= 28 ? .7 : .22, mark })
    }
  }
  return letters
}

export function bindVariableProximity(root: HTMLElement) {
  if (typeof Intl.Segmenter !== 'function') return

  const preference = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
  const segments = new Intl.Segmenter(document.documentElement.lang, { granularity: 'grapheme' })
  const ink = document.createElement('div')
  ink.className = 'portfolio-proximity-ink'
  ink.setAttribute('aria-hidden', 'true')
  ink.inert = true
  let target: Element | null = null
  let letters: Letter[] = []
  let frame = 0
  let point = { x: 0, y: 0 }

  const clear = () => {
    cancelAnimationFrame(frame)
    frame = 0
    target = null
    letters = []
    ink.replaceChildren()
  }

  const paint = () => {
    frame = 0
    if (!target?.isConnected || !preference.matches || document.hidden || !window.getSelection()?.isCollapsed) return clear()
    for (const letter of letters) {
      const distance = Math.hypot(point.x - letter.x, point.y - letter.y)
      if (distance >= letter.radius) {
        letter.mark.remove()
        continue
      }
      const proximity = 1 - distance / letter.radius
      const strength = proximity * proximity * (3 - 2 * proximity)
      letter.mark.style.setProperty('--proximity-amount', strength.toFixed(3))
      letter.mark.style.setProperty('--proximity-stroke', `${letter.stroke * strength}px`)
      if (!letter.mark.isConnected) ink.append(letter.mark)
    }
  }

  const findTarget = (hit: EventTarget | null) => {
    if (!(hit instanceof Element) || hit.closest(excluded)) return null
    const text = hit.closest(textSelector)
    return text && root.contains(text) ? text : null
  }

  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || event.buttons || !preference.matches || document.hidden) return
    const next = findTarget(event.target)
    if (!next) {
      if (target) clear()
      return
    }
    if (target !== next) {
      ink.replaceChildren()
      target = next
      letters = measureLetters(next, segments)
      if (!ink.isConnected) document.body.append(ink)
    }
    point = { x: event.clientX, y: event.clientY }
    if (!frame) frame = requestAnimationFrame(paint)
  }

  const leave = (event: PointerEvent) => {
    if (target && findTarget(event.relatedTarget) !== target) clear()
  }

  root.addEventListener('pointermove', move, { passive: true })
  root.addEventListener('pointerout', leave)
  root.addEventListener('pointerdown', clear)
  window.addEventListener('scroll', clear, { capture: true, passive: true })
  document.addEventListener('visibilitychange', clear)
  document.addEventListener('selectionchange', clear)
  preference.addEventListener('change', clear)
  return {
    clear,
    dispose() {
      clear()
      ink.remove()
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerout', leave)
      root.removeEventListener('pointerdown', clear)
      window.removeEventListener('scroll', clear, true)
      document.removeEventListener('visibilitychange', clear)
      document.removeEventListener('selectionchange', clear)
      preference.removeEventListener('change', clear)
    },
  }
}
