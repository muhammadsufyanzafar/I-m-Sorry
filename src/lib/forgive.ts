/** Scale of the "Forgive" button after `n` presses of "Not yet". */
export function forgiveScale(n: number): number {
  const steps = [1, 1.35, 1.7, 2.1, 2.5]
  if (n < steps.length) return steps[Math.max(0, n)]
  return Math.min(3.2, 2.5 + (n - 4) * 0.3)
}

/** Scale of the "Not yet" button after `n` presses (never below 0.45). */
export function notYetScale(n: number): number {
  const steps = [1, 0.85, 0.7, 0.55, 0.45]
  return steps[Math.min(Math.max(0, n), steps.length - 1)]
}

/** Picks the entry for press count `n`, repeating the last entry. */
export function pick<T>(list: readonly T[], n: number): T {
  return list[Math.min(Math.max(0, n), list.length - 1)]
}

/** Clamp the Forgive scale so the button never grows wider than the viewport. */
export function clampToViewport(scale: number, baseWidth: number, viewportWidth: number, margin = 24) {
  if (baseWidth <= 0) return scale
  return Math.max(1, Math.min(scale, (viewportWidth - margin) / baseWidth))
}
