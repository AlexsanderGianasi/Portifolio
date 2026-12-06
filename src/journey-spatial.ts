export const clamp = (value: number) => Math.min(1, Math.max(0, value))
const mix = (from: number, to: number, progress: number) => from + (to - from) * progress
const smooth = (value: number) => value * value * (3 - 2 * value)
const phase = (value: number, start: number, end: number) => smooth(clamp((value - start) / (end - start)))

export const journeyMotion = {
  duration: 2000,
  assetWait: 360,
  camera: [.08, .89],
  titleOut: [.01, .42],
  titleIn: [.44, .98],
  proseOut: [0, .27],
  proseIn: [.65, .99],
  artOut: [.37, .85],
  artIn: [.19, .73],
} as const

type Point = { x: number; y: number; z: number }
type Scene = { camera: Point; drift: number; artLeft?: boolean }
type Viewport = { width: number; height: number; contentWidth: number; compact: boolean }

export function journeyCamera(from: Scene, to: Scene, progress: number, viewport: Viewport) {
  const advance = phase(progress, ...journeyMotion.camera)
  const turn = Math.sin(advance * Math.PI)
  const compact = Math.min(1, viewport.width / 1440, viewport.height / 770) * (viewport.compact ? .7 : 1)
  const x = mix(from.camera.x, to.camera.x, advance) + turn * (to.camera.x - from.camera.x) * .23
  const y = mix(from.camera.y, to.camera.y, advance) - turn * 34 * compact
  const z = mix(from.camera.z, to.camera.z, advance)
  const focal = Math.round(Math.max(780, Math.min(1180, viewport.width * .74)))
  const yaw = turn * Math.max(-6, Math.min(6, (to.camera.x - from.camera.x) / 18))
  const pitch = turn * (to.camera.y - from.camera.y) / 19
  const depthFactor = Math.min(1, (viewport.compact ? 290 : 850) / Math.max(1, Math.abs(to.camera.z - from.camera.z)))
  return { x, y, z, focal, yaw, pitch, advance, compact, depthFactor }
}

type Camera = ReturnType<typeof journeyCamera>

export function journeyProjectedScene(scene: Scene, camera: Camera, progress: number, incoming: boolean, viewport: Viewport, textSpan: number) {
  const side = scene.artLeft ? -1 : 1
  const distance = (camera.z - scene.camera.z) * camera.depthFactor
  const depth = Math.min(camera.focal * .64, distance)
  const travel = incoming ? 1 - camera.advance : camera.advance
  const arc = Math.sin(travel * Math.PI / 2)
  const artX = (scene.camera.x - camera.x) * Math.max(.35, camera.depthFactor) + side * scene.drift * viewport.contentWidth
    * (incoming ? -.155 * arc : .36 * travel ** 1.26)
  const artY = scene.camera.y - camera.y + viewport.height * (incoming ? .06 : -.13) * travel
  const artAlpha = incoming ? phase(progress, ...journeyMotion.artIn) : 1 - phase(progress, ...journeyMotion.artOut)
  const soft = Math.min(11, Math.abs(distance) / 74) * camera.compact
  const text = incoming ? phase(progress, ...journeyMotion.titleIn) : 1 - phase(progress, ...journeyMotion.titleOut)
  const prose = incoming ? phase(progress, ...journeyMotion.proseIn) : 1 - phase(progress, ...journeyMotion.proseOut)
  const cards = incoming ? phase(progress, .45, .91) : 1 - phase(progress, .14, .52)
  return {
    artX, artY, depth, artAlpha, soft,
    artPitch: camera.pitch + (incoming ? 4 : -7) * travel,
    artYaw: camera.yaw + side * (incoming ? -12 : 16) * travel,
    artRoll: side * (incoming ? -4 : 8) * travel,
    artMask: (incoming ? 4 : 9) * (1 - artAlpha),
    text, prose, cards,
    textX: textSpan * travel * .8,
    textY: (incoming ? 32 : -37) * travel,
    textZ: distance * (incoming ? .16 : .105),
    wordY: incoming ? 1 : -1,
  }
}

// Each plane is positioned on a repeating stretch of the world. It wraps while transparent.
export const journeyPlanes = [
  { shift: 120, span: 1680, far: -1060, near: 290, sway: .36, opacity: .54 },
  { shift: 930, span: 1680, far: -1060, near: 290, sway: .49, opacity: .48 },
  { shift: 340, span: 1280, far: -600, near: 520, sway: .8, opacity: .65 },
  { shift: 990, span: 1280, far: -580, near: 560, sway: 1.1, opacity: .58 },
]

export function journeyProjectedPlane(plane: typeof journeyPlanes[number], camera: Camera) {
  const position = ((camera.z + plane.shift) % plane.span) / plane.span
  const z = Math.min(camera.focal * .62, mix(plane.far, plane.near, position))
  const x = -camera.x * plane.sway
  const y = -camera.y * plane.sway
  const opacity = phase(position, .015, .22) * (1 - phase(position, .73, .995)) * plane.opacity
  return { x, y, z, opacity }
}
