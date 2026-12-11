import { motion } from 'framer-motion'
import { HeartShape } from './illustrations/Sparkle'

export function ProgressDots({ index, total = 6 }: { index: number; total?: number }) {
  return (
    <div className="mt-4 flex items-center justify-center gap-2" role="img" aria-label={`Step ${index + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) =>
        i === index ? (
          <motion.span
            key={i}
            className="block h-3.5 w-3.5"
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          >
            <HeartShape className="h-full w-full" color="var(--pink-deep)" />
          </motion.span>
        ) : (
          <span
            key={i}
            className="block h-2 w-2 rounded-full"
            style={{ background: i < index ? 'var(--pink)' : 'rgba(205,184,238,.55)' }}
          />
        ),
      )}
    </div>
  )
}
