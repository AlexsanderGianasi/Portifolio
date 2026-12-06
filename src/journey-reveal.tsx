import type { CSSProperties } from 'react'

export function JourneyReveal({ text }: { text: string }) {
  const pieces = text.split(/(\s+)/)
  const count = pieces.filter((piece) => piece.trim()).length
  let word = 0
  return pieces.map((piece, index) => {
    if (!piece.trim()) return piece
    const start = word++ / Math.max(1, count - 1) * .58
    return <span className="journey-word" key={index} style={{ '--word-start': start } as CSSProperties}>{piece}</span>
  })
}
