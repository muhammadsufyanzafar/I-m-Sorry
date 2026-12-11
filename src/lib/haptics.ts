import { isCoarsePointer } from './env'

/** Vibrate on phones that support it; silently does nothing elsewhere. */
export function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
    if (!isCoarsePointer()) return
    navigator.vibrate(pattern)
  } catch {
    /* unsupported – ignore */
  }
}
