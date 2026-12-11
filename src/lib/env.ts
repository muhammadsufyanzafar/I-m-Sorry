const mq = (q: string) =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(q).matches

export const prefersReducedMotion = () => mq('(prefers-reduced-motion: reduce)')

/** True on devices with a real mouse (custom cursor, dodge, tilt-to-cursor). */
export const canHover = () => mq('(hover: hover) and (pointer: fine)')

export const isCoarsePointer = () => mq('(pointer: coarse)')

/** Half the particles on weaker devices. */
export const isLowEnd = () =>
  typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 4

export const particleFactor = () => (prefersReducedMotion() ? 0.25 : isLowEnd() ? 0.5 : 1)

export const scaled = (n: number) => Math.max(1, Math.round(n * particleFactor()))
