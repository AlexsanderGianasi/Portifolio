import { journeyTimeline } from './journey-content'

export function JourneyCalibration() {
  return <details className="journey-calibration" data-journey-calibration>
    <summary>Journey calibration</summary>
    <div className="journey-calibration-controls">
      <label>From <select data-calibration-scene defaultValue="0">
        {journeyTimeline.slice(0, -1).map(({ id }, index) => <option value={index} key={id}>{id}</option>)}
      </select></label>
      <div className="journey-calibration-beats" role="group" aria-label="Transition progress">
        {[0, 25, 50, 75, 100].map((beat) => <button type="button" key={beat} data-calibration-beat={beat}>{beat}%</button>)}
      </div>
      <pre data-calibration-output />
    </div>
  </details>
}

export function bindJourneyCalibration(track: HTMLElement, seek: (scene: number, progress: number) => void) {
  const panel = track.querySelector<HTMLDetailsElement>('[data-journey-calibration]')
  const select = panel?.querySelector<HTMLSelectElement>('[data-calibration-scene]')
  const output = panel?.querySelector('[data-calibration-output]')
  if (!panel || !select || !output) return

  const onClick = (event: MouseEvent) => {
    const beat = event.target instanceof HTMLElement ? event.target.dataset.calibrationBeat : undefined
    if (beat !== undefined) seek(Number(select.value), Number(beat) / 100)
  }

  panel.addEventListener('click', onClick)
  return {
    update(lines: string[]) {
      if (!panel.open) return
      const text = lines.join('\n')
      if (output.textContent !== text) output.textContent = text
    },
    dispose() { panel.removeEventListener('click', onClick) },
  }
}
