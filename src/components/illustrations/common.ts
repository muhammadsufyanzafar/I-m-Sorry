/** Shared sticker-style drawing tokens for the hand-drawn characters. */
export const LINE = '#6E5A5A'
export const BLUSH = '#F4A9C4'
export const stroke = {
  stroke: LINE,
  strokeWidth: 2.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

/** Gentle forever-loop helper for framer-motion `transition`. */
export const loop = (duration: number, delay = 0) => ({
  duration,
  delay,
  repeat: Infinity,
  ease: 'easeInOut' as const,
})

/** Blink: eyes squash shut very briefly every few seconds. */
export const blink = (every = 4.2, delay = 0) => ({
  animate: { scaleY: [1, 1, 0.12, 1, 1] },
  transition: { duration: every, delay, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] },
})
