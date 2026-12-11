import { motion } from 'framer-motion'
import { BLUSH, LINE, blink, loop, stroke } from './common'

export type CatMood = 'hug' | 'teary' | 'resting'

interface Props {
  mood?: CatMood
  className?: string
  label?: string
}

/** Chubby round mochi-cat. "hug" = hugging itself, "teary" = crying, "resting" = sleepy on a cushion. */
export function SadCat({ mood = 'hug', className, label }: Props) {
  const resting = mood === 'resting'
  return (
    <svg
      viewBox="0 0 160 130"
      className={className}
      role="img"
      aria-label={label ?? (resting ? 'A sleepy white cat resting on a cushion' : 'A sad white cat hugging itself')}
    >
      <ellipse cx="80" cy="118" rx="50" ry="6" fill={LINE} opacity="0.12" />
      {resting && <ellipse cx="80" cy="112" rx="58" ry="11" fill="#E9D9FA" {...stroke} />}

      <motion.g
        style={{ originX: '50%', originY: '100%' }}
        animate={resting ? { scaleY: [1, 1.025, 1], scaleX: [1, 0.99, 1] } : { y: [0, 1.6, 0, 1.2, 0], scaleY: [1, 0.985, 1, 0.99, 1] }}
        transition={loop(resting ? 3.6 : 2.6)}
      >
        {/* ears (drawn first, body overlaps their base) */}
        <motion.path
          d="M50 58 L50 36 Q51 31 56 34 L70 47 Z"
          fill="#fff"
          {...stroke}
          style={{ originX: '60%', originY: '100%' }}
          animate={{ rotate: [0, 0, -7, 0, 0] }}
          transition={{ duration: 5, repeat: Infinity, times: [0, 0.7, 0.75, 0.8, 1], delay: 1 }}
        />
        <path d="M110 58 L110 36 Q109 31 104 34 L90 47 Z" fill="#fff" {...stroke} />
        <path d="M54 44 L55 39 L60 43" fill="none" stroke={BLUSH} strokeWidth="2" strokeLinecap="round" />
        <path d="M106 44 L105 39 L100 43" fill="none" stroke={BLUSH} strokeWidth="2" strokeLinecap="round" />

        {/* mochi body */}
        <path
          d="M38 112 C27 111 24 95 28 80 C33 58 52 44 80 44 C108 44 127 58 132 80 C136 95 133 111 122 112 Z"
          fill="#fff"
          {...stroke}
        />
        {/* forehead stripes */}
        <path d="M74 50 L75 56 M80 49 L80 56 M86 50 L85 56" stroke="#CDBFBF" strokeWidth="2.2" strokeLinecap="round" />

        {/* brows */}
        {!resting && (
          <path d="M57 64 L67 61 M93 61 L103 64" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
        )}

        {/* eyes */}
        {resting ? (
          <path d="M59 73 Q65 78 71 73 M89 73 Q95 78 101 73" fill="none" {...stroke} strokeWidth="2.4" />
        ) : (
          <motion.g style={{ originX: '50%', originY: '50%' }} {...blink(4.4, 0.6)}>
            <ellipse cx="65" cy="73" rx={mood === 'teary' ? 4.4 : 3.6} ry={mood === 'teary' ? 4.8 : 4.2} fill={LINE} />
            <ellipse cx="95" cy="73" rx={mood === 'teary' ? 4.4 : 3.6} ry={mood === 'teary' ? 4.8 : 4.2} fill={LINE} />
            <circle cx="66.4" cy="71.4" r="1.4" fill="#fff" />
            <circle cx="96.4" cy="71.4" r="1.4" fill="#fff" />
            {mood === 'teary' && (
              <>
                <path d="M60 77.5 Q65 80 70 77.5" stroke="#9FD3F0" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                <path d="M90 77.5 Q95 80 100 77.5" stroke="#9FD3F0" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </>
            )}
          </motion.g>
        )}

        {/* blush + mouth */}
        <ellipse cx="55" cy="83" rx="6.5" ry="3.6" fill={BLUSH} opacity="0.75" />
        <ellipse cx="105" cy="83" rx="6.5" ry="3.6" fill={BLUSH} opacity="0.75" />
        {resting ? (
          <path d="M76 84 Q80 87 84 84" fill="none" {...stroke} strokeWidth="2.2" />
        ) : (
          <path d="M75 86 Q80 81.5 85 86" fill="none" {...stroke} strokeWidth="2.2" />
        )}

        {/* arms hugging itself / tucked paws */}
        {resting ? (
          <>
            <ellipse cx="64" cy="106" rx="9" ry="5.5" fill="#fff" {...stroke} />
            <ellipse cx="96" cy="106" rx="9" ry="5.5" fill="#fff" {...stroke} />
          </>
        ) : (
          <>
            <path d="M42 92 Q58 108 77 100" fill="none" {...stroke} />
            <path d="M118 92 Q102 108 83 100" fill="none" {...stroke} />
            <ellipse cx="77" cy="99.5" rx="5.5" ry="4.5" fill="#fff" {...stroke} />
            <ellipse cx="84" cy="100.5" rx="5.5" ry="4.5" fill="#fff" {...stroke} />
          </>
        )}
      </motion.g>

      {/* falling tears */}
      {mood !== 'resting' && (
        <motion.path
          d="M62 80 Q59.5 85 62 87 Q64.5 85 62 80 Z"
          fill="#A9DBF5"
          stroke="#7FBFE0"
          strokeWidth="1"
          animate={{ y: [0, 0, 16], opacity: [0, 1, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, times: [0, 0.3, 1], ease: 'easeIn', repeatDelay: mood === 'teary' ? 0.2 : 1.4 }}
        />
      )}
      {mood === 'teary' && (
        <motion.path
          d="M98 80 Q95.5 85 98 87 Q100.5 85 98 80 Z"
          fill="#A9DBF5"
          stroke="#7FBFE0"
          strokeWidth="1"
          animate={{ y: [0, 0, 16], opacity: [0, 1, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, times: [0, 0.3, 1], ease: 'easeIn', delay: 0.9 }}
        />
      )}

      {/* sleepy z's */}
      {resting &&
        [0, 1, 2].map((i) => (
          <motion.text
            key={i}
            x={118 + i * 7}
            y={46 - i * 9}
            fontSize={9 + i * 2}
            fill={LINE}
            fontFamily="Quicksand, sans-serif"
            fontWeight="700"
            animate={{ opacity: [0, 1, 0], y: [0, -6, -10] }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.6 }}
          >
            z
          </motion.text>
        ))}
    </svg>
  )
}
