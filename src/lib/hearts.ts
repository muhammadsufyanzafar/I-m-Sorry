/** Tiny event bus: anything can ask the <FloatingHearts/> layer for a heart burst. */
export interface BurstOptions {
  count?: number
  /** Even ring instead of a random spray. */
  ring?: boolean
  /** Travel distance in px. */
  spread?: number
}

export type HeartIntensity = 'low' | 'high'

type BurstListener = (x: number, y: number, opts: BurstOptions) => void
type IntensityListener = (level: HeartIntensity) => void

const burstListeners = new Set<BurstListener>()
const intensityListeners = new Set<IntensityListener>()
let intensity: HeartIntensity = 'low'

export function emitHearts(x: number, y: number, opts: BurstOptions = {}) {
  burstListeners.forEach((l) => l(x, y, opts))
}

export function emitHeartsFrom(el: Element | null, opts: BurstOptions = {}) {
  if (!el) return
  const r = el.getBoundingClientRect()
  emitHearts(r.left + r.width / 2, r.top + r.height / 2, opts)
}

export function setHeartIntensity(level: HeartIntensity) {
  intensity = level
  intensityListeners.forEach((l) => l(level))
}

export const getHeartIntensity = () => intensity

export function onHeartBurst(l: BurstListener) {
  burstListeners.add(l)
  return () => {
    burstListeners.delete(l)
  }
}

export function onHeartIntensity(l: IntensityListener) {
  intensityListeners.add(l)
  return () => {
    intensityListeners.delete(l)
  }
}
