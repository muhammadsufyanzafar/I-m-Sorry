import { useReducedMotion as useFramerReducedMotion } from 'framer-motion'

/** `true` when the visitor asked the OS for less motion. */
export function useReducedMotion(): boolean {
  return useFramerReducedMotion() ?? false
}
