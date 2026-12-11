import { useSyncExternalStore } from 'react'
import { isSoundEnabled, setSoundEnabled, sound, subscribeSound } from '../lib/audio'

export function useSound() {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => false)
  return { enabled, toggle: () => setSoundEnabled(!enabled), sound }
}
