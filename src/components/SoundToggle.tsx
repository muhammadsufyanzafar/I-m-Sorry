import { motion } from 'framer-motion'
import { useSound } from '../hooks/useSound'

export function SoundToggle() {
  const { enabled, toggle } = useSound()
  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute sound' : 'Turn sound on'}
      title={enabled ? 'Mute sound' : 'Turn sound on'}
      className="sound-toggle fixed z-50 grid h-11 w-11 place-items-center rounded-full text-lg"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.9 }}
    >
      <span aria-hidden="true">{enabled ? '🔈' : '🔇'}</span>
    </motion.button>
  )
}
