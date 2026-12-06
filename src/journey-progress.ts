import { bindJourneyStage } from './journey-stage'

export function createJourneyProgress(schedule: () => void) {
  const body = document.querySelector<HTMLElement>('[data-journey-body]')
  const chapters = Array.from(body?.querySelectorAll<HTMLElement>('[data-journey-chapter]') ?? [])
  if (!body || !chapters.length) return

  const links = Array.from(body.querySelectorAll<HTMLAnchorElement>('[data-journey-link]'))
  const mobileLabel = body.querySelector('[data-journey-current]')
  const count = body.querySelector('[data-journey-current-count]')
  const announcement = body.querySelector('[data-journey-announcement]')
  const stage = bindJourneyStage(body, schedule)
  const growth = chapters.findIndex((chapter) => chapter.hasAttribute('data-journey-growth'))
  let positions: number[] = []
  let end = 0
  let active: string | undefined
  let progress = ''
  let growthProgress = ''
  let readingIndex = -1
  let cinematic = false

  return {
    invalidate() { positions = []; stage?.invalidate() },
    dispose() { stage?.dispose() },
    update(scroll: number, viewport: number, header: number) {
      const scene = stage?.update(scroll, header, readingIndex) ?? null
      if (cinematic !== (scene !== null)) {
        cinematic = scene !== null
        positions = []
        scroll = window.scrollY
      }
      const readingLine = scroll + header + Math.min(100, viewport * .13)
      if (scene === null) {
        if (!positions.length) {
          positions = chapters.map((chapter) => chapter.getBoundingClientRect().top + scroll)
          end = body.getBoundingClientRect().bottom + scroll
        }
        const upcoming = positions.findIndex((position) => position > readingLine)
        readingIndex = (upcoming < 0 ? chapters.length : upcoming) - 1
      }
      const index = scene ?? readingIndex
      const current = chapters[index]?.dataset.journeyFrame ?? 'abertura'
      if (current !== active) {
        for (const link of links) {
          if (link.dataset.journeyLink === current) link.setAttribute('aria-current', 'location')
          else link.removeAttribute('aria-current')
        }
        const label = links.find((link) => link.dataset.journeyLink === current)?.dataset.journeyLabel
        if (mobileLabel) mobileLabel.textContent = label && index >= 0 ? ` · ${label}` : ''
        if (count) count.textContent = `${String(index + 1).padStart(2, '0')} / ${chapters.length}`
        if (announcement) announcement.textContent = scene === null ? '' : label ?? ''
        active = current
      }
      const distance = Math.max(1, end - positions[0] - viewport + header)
      const next = (scene === null
        ? Math.max(0, Math.min(1, (readingLine - positions[0]) / distance))
        : stage?.progress() ?? 0).toFixed(3)
      if (next !== progress) {
        body.style.setProperty('--journey-progress', next)
        progress = next
      }
      if (scene === null && growth >= 0 && positions[growth + 1] !== undefined) {
        const from = positions[growth]
        const length = Math.max(1, positions[growth + 1] - from - viewport * .35)
        const local = Math.max(0, Math.min(1, (readingLine - from) / length)).toFixed(3)
        if (local !== growthProgress) {
          chapters[growth].style.setProperty('--journey-step-progress', local)
          growthProgress = local
        }
      }
    },
  }
}
