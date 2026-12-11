import { motion } from 'framer-motion'
import { BLUSH, LINE, blink, loop, stroke } from './common'

/** A small white bunny with floppy ears, curled up and sad, under a swaying thread. */
export function SadBunny({ className, label }: { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 160 130" className={className} role="img" aria-label={label ?? 'A sad white bunny sitting curled up'}>
      {/* dangling thread with a tiny star charm */}
      <motion.g style={{ originX: '50%', originY: '0%' }} animate={{ rotate: [-7, 7, -7] }} transition={loop(4.2)}>
        <line x1="120" y1="-2" x2="120" y2="44" stroke={LINE} strokeWidth="1.4" opacity="0.7" />
        <path
          d="M120 44 C121 49 123 51 128 52 C123 53 121 55 120 60 C119 55 117 53 112 52 C117 51 119 49 120 44 Z"
          fill="#FFF6C9"
          stroke={LINE}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </motion.g>

      <ellipse cx="74" cy="120" rx="46" ry="5.5" fill={LINE} opacity="0.12" />

      <motion.g style={{ originX: '50%', originY: '100%' }} animate={{ y: [0, 1.4, 0], scaleY: [1, 0.985, 1] }} transition={loop(3)}>
        {/* curled body */}
        <path d="M38 116 C30 104 36 88 52 84 L96 84 C112 88 118 104 110 116 Z" fill="#fff" {...stroke} />
        {/* tail */}
        <circle cx="112" cy="110" r="6.5" fill="#fff" {...stroke} />

        {/* head */}
        <ellipse cx="74" cy="66" rx="30" ry="25" fill="#fff" {...stroke} />

        {/* floppy ears */}
        <motion.g style={{ originX: '100%', originY: '0%' }} animate={{ rotate: [0, 0, 6, 0, 0] }} transition={{ duration: 4.6, repeat: Infinity, times: [0, 0.6, 0.66, 0.72, 1] }}>
          <path d="M58 46 C44 38 28 50 30 74 C31 86 41 88 45 78 C49 66 54 58 62 54 Z" fill="#fff" {...stroke} />
          <path d="M53 52 C43 50 36 60 37 73 C38 79 42 79 44 74" fill="none" stroke={BLUSH} strokeWidth="3.2" strokeLinecap="round" />
        </motion.g>
        <motion.g style={{ originX: '0%', originY: '0%' }} animate={{ rotate: [0, 0, -5, 0, 0] }} transition={{ duration: 5.4, repeat: Infinity, times: [0, 0.4, 0.46, 0.52, 1], delay: 1.2 }}>
          <path d="M90 46 C104 38 120 50 118 74 C117 86 107 88 103 78 C99 66 94 58 86 54 Z" fill="#fff" {...stroke} />
          <path d="M95 52 C105 50 112 60 111 73 C110 79 106 79 104 74" fill="none" stroke={BLUSH} strokeWidth="3.2" strokeLinecap="round" />
        </motion.g>

        {/* face */}
        <path d="M58 60 L66 58 M82 58 L90 60" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
        <motion.g style={{ originX: '50%', originY: '50%' }} {...blink(3.8, 1.1)}>
          <ellipse cx="64" cy="68" rx="3.2" ry="3.8" fill={LINE} />
          <ellipse cx="84" cy="68" rx="3.2" ry="3.8" fill={LINE} />
          <circle cx="65.2" cy="66.6" r="1.2" fill="#fff" />
          <circle cx="85.2" cy="66.6" r="1.2" fill="#fff" />
        </motion.g>
        <ellipse cx="55" cy="76" rx="5.5" ry="3.2" fill={BLUSH} opacity="0.75" />
        <ellipse cx="93" cy="76" rx="5.5" ry="3.2" fill={BLUSH} opacity="0.75" />
        <path d="M71 77 Q74 74.5 77 77" fill="none" {...stroke} strokeWidth="2" />

        {/* paws hugging knees */}
        <ellipse cx="64" cy="96" rx="7" ry="5" fill="#fff" {...stroke} />
        <ellipse cx="84" cy="96" rx="7" ry="5" fill="#fff" {...stroke} />
      </motion.g>

      <motion.path
        d="M84 73 Q81.5 78 84 80 Q86.5 78 84 73 Z"
        fill="#A9DBF5"
        stroke="#7FBFE0"
        strokeWidth="1"
        animate={{ y: [0, 0, 14], opacity: [0, 1, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, times: [0, 0.3, 1], ease: 'easeIn', repeatDelay: 1 }}
      />
    </svg>
  )
}
