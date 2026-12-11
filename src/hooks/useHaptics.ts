import { vibrate } from '../lib/haptics'

/** Light wrapper so components can `const buzz = useHaptics(); buzz(10)`. */
export function useHaptics() {
  return vibrate
}
