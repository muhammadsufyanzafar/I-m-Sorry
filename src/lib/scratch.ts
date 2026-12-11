/**
 * Fraction (0–1) of pixels that have been scratched away.
 * `data` is RGBA image data of the scratch *mask* (opaque where scratched).
 */
export function clearedFraction(data: ArrayLike<number>, alphaThreshold = 128): number {
  const total = Math.floor(data.length / 4)
  if (total === 0) return 0
  let cleared = 0
  for (let i = 3; i < data.length; i += 4) if (data[i] >= alphaThreshold) cleared++
  return cleared / total
}

/** Zig-zag sweep used by "Reveal it for me": a list of points covering the card. */
export function zigZagPath(w: number, h: number, brush: number) {
  const rows = Math.max(2, Math.ceil(h / (brush * 0.7)))
  const pts: { x: number; y: number }[] = []
  for (let r = 0; r <= rows; r++) {
    const y = (r / rows) * h
    pts.push(r % 2 === 0 ? { x: -brush / 2, y } : { x: w + brush / 2, y })
  }
  return pts
}

/** Small deterministic PRNG so the decorative dots look the same each render. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
