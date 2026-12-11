import { motionValue } from 'framer-motion'
import { useEffect } from 'react'
import { prefersReducedMotion } from '../lib/env'

/**
 * Shared, app-wide pointer position normalised to -1…1 around the viewport centre.
 * Fed by the mouse/touch, or by device tilt on phones. Drives parallax + card tilt.
 */
export const pointerX = motionValue(0)
export const pointerY = motionValue(0)

export function usePointerField() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    const onMove = (e: PointerEvent) => {
      pointerX.set((e.clientX / window.innerWidth) * 2 - 1)
      pointerY.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    const onLeave = () => {
      pointerX.set(0)
      pointerY.set(0)
    }
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      pointerX.set(Math.max(-1, Math.min(1, e.gamma / 30)))
      pointerY.set(Math.max(-1, Math.min(1, (e.beta - 45) / 30)))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('deviceorientation', onTilt, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('deviceorientation', onTilt)
    }
  }, [])
}
