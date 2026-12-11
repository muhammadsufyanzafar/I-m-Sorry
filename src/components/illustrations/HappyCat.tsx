import { motion } from 'framer-motion'
import { BLUSH, LINE, loop, stroke } from './common'

/** Overjoyed mochi-cat with happy closed eyes and little floating hearts. */
export function HappyCat({ className, label }: { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 160 140" className={className} role="img" aria-label={label ?? 'A happy cat with hearts'}>
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d="M0 3 C0 -1 5 -2 6 2 C7 -2 12 -1 12 3 C12 7 6 10 6 12 C6 10 0 7 0 3 Z"
          fill={i === 1 ? '#CDB8EE' : '#EFA7C4'}
          initial={{ x: 40 + i * 32, y: 40, opacity: 0 }}
          animate={{ y: [40, 6], opacity: [0, 1, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.7, ease: 'easeOut' }}
        />
      ))}
      <ellipse cx="80" cy="130" rx="50" ry="6" fill={LINE} opacity="0.12" />
      <motion.g style={{ originX: '50%', originY: '100%' }} animate={{ y: [0, -5, 0], scaleY: [1, 1.02, 1] }} transition={loop(1.4)}>
        <path d="M50 68 L50 46 Q51 41 56 44 L70 57 Z" fill="#fff" {...stroke} />
        <path d="M110 68 L110 46 Q109 41 104 44 L90 57 Z" fill="#fff" {...stroke} />
        <path d="M38 124 C27 123 24 105 28 90 C33 68 52 54 80 54 C108 54 127 68 132 90 C136 105 133 123 122 124 Z" fill="#fff" {...stroke} />
        <path d="M74 60 L75 66 M80 59 L80 66 M86 60 L85 66" stroke="#CDBFBF" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M58 84 Q64 77 70 84 M90 84 Q96 77 102 84" fill="none" {...stroke} />
        <ellipse cx="54" cy="93" rx="7" ry="4" fill={BLUSH} opacity="0.85" />
        <ellipse cx="106" cy="93" rx="7" ry="4" fill={BLUSH} opacity="0.85" />
        <path d="M73 92 Q80 102 87 92 Z" fill="#F7A1B8" {...stroke} strokeWidth="2.2" />
        <motion.path
          d="M40 100 Q30 88 36 80"
          fill="none"
          {...stroke}
          style={{ originX: '100%', originY: '100%' }}
          animate={{ rotate: [0, -14, 0] }}
          transition={loop(0.9)}
        />
        <path d="M120 100 Q130 88 124 80" fill="none" {...stroke} />
      </motion.g>
    </svg>
  )
}
