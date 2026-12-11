import { motion } from 'framer-motion'
import { BLUSH, LINE, blink, loop, stroke } from './common'

/** Mochi-cat peeking over a little "sorry" card, big hopeful eyes. */
export function HopefulCat({ className, label, sign = 'sorry ♥' }: { className?: string; label?: string; sign?: string }) {
  return (
    <svg viewBox="0 0 160 130" className={className} role="img" aria-label={label ?? 'A hopeful cat holding a little sorry card'}>
      <ellipse cx="80" cy="120" rx="50" ry="6" fill={LINE} opacity="0.12" />
      <motion.g style={{ originX: '50%', originY: '100%' }} animate={{ y: [0, -2, 0] }} transition={loop(2.2)}>
        <path d="M50 58 L50 36 Q51 31 56 34 L70 47 Z" fill="#fff" {...stroke} />
        <path d="M110 58 L110 36 Q109 31 104 34 L90 47 Z" fill="#fff" {...stroke} />
        <path d="M38 114 C27 113 24 95 28 80 C33 58 52 44 80 44 C108 44 127 58 132 80 C136 95 133 113 122 114 Z" fill="#fff" {...stroke} />
        <path d="M74 50 L75 56 M80 49 L80 56 M86 50 L85 56" stroke="#CDBFBF" strokeWidth="2.2" strokeLinecap="round" />

        {/* big sparkly eyes looking up */}
        <motion.g style={{ originX: '50%', originY: '50%' }} {...blink(3.6, 0.3)}>
          <ellipse cx="64" cy="68" rx="6" ry="6.6" fill={LINE} />
          <ellipse cx="96" cy="68" rx="6" ry="6.6" fill={LINE} />
          <circle cx="66.2" cy="65.4" r="2.4" fill="#fff" />
          <circle cx="98.2" cy="65.4" r="2.4" fill="#fff" />
          <circle cx="62" cy="71" r="1.1" fill="#fff" />
          <circle cx="94" cy="71" r="1.1" fill="#fff" />
        </motion.g>
        <ellipse cx="52" cy="80" rx="6.5" ry="3.6" fill={BLUSH} opacity="0.8" />
        <ellipse cx="108" cy="80" rx="6.5" ry="3.6" fill={BLUSH} opacity="0.8" />
        <path d="M76 79 Q78 82 80 79 Q82 82 84 79" fill="none" {...stroke} strokeWidth="2" />

        {/* the little card */}
        <motion.g style={{ originX: '50%', originY: '100%' }} animate={{ rotate: [-3, 3, -3] }} transition={loop(2.6)}>
          <rect x="50" y="88" width="60" height="26" rx="4" fill="#FFF8EC" {...stroke} />
          <text x="80" y="106" textAnchor="middle" fontFamily="'Dancing Script', cursive" fontWeight="700" fontSize="13" fill="#C9729B">
            {sign}
          </text>
          <ellipse cx="52" cy="92" rx="6" ry="5" fill="#fff" {...stroke} />
          <ellipse cx="108" cy="92" rx="6" ry="5" fill="#fff" {...stroke} />
        </motion.g>
      </motion.g>
    </svg>
  )
}
