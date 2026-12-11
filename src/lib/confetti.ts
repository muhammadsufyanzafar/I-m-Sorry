import confetti from 'canvas-confetti'
import { particleFactor } from './env'

const HEART_PATH =
  'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z'

let heart: confetti.Shape | null = null
const getHeart = () => (heart ??= confetti.shapeFromPath({ path: HEART_PATH }))

const COLORS = ['#EFA7C4', '#D987AE', '#CDB8EE', '#B39BE3', '#F6C6AE', '#FFFFFF']

/** Full-screen heart confetti for the big "Forgive" moment. */
export function heartConfetti() {
  const f = particleFactor()
  const shapes = [getHeart()]
  const base = { shapes, colors: COLORS, scalar: 1.6, ticks: 260, gravity: 0.85, zIndex: 60, disableForReducedMotion: false }

  if (f < 0.5) {
    void confetti({ ...base, particleCount: 24, spread: 80, origin: { y: 0.6 } })
    return
  }
  void confetti({ ...base, particleCount: Math.round(90 * f), spread: 100, startVelocity: 45, origin: { y: 0.65 } })
  setTimeout(() => {
    void confetti({ ...base, particleCount: Math.round(50 * f), angle: 60, spread: 70, origin: { x: 0, y: 0.75 } })
    void confetti({ ...base, particleCount: Math.round(50 * f), angle: 120, spread: 70, origin: { x: 1, y: 0.75 } })
  }, 180)
  setTimeout(() => {
    void confetti({ ...base, particleCount: Math.round(40 * f), spread: 160, startVelocity: 25, origin: { y: 0.3 } })
  }, 420)
}
