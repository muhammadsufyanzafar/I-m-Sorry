import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Card } from '../components/Card'
import { HeartButton } from '../components/HeartButton'
import { ScratchCard, type ScratchHandle } from '../components/ScratchCard'
import { useStory } from '../lib/storyContext'
import type { ScreenProps } from './types'

export function Screen1Scratch({ index, onNext }: ScreenProps) {
  const { scratch } = useStory()
  const ref = useRef<ScratchHandle>(null)
  const [revealed, setRevealed] = useState(false)

  return (
    <Card index={index} tilt={false}>
      <h1 className="title">{scratch.title}</h1>
      <p className="subtitle mb-4">{scratch.subtitle}</p>

      <ScratchCard
        ref={ref}
        hiddenText={scratch.hidden}
        layerText={scratch.layerText}
        threshold={scratch.threshold}
        onReveal={() => setRevealed(true)}
      />

      <div className="mt-3 flex min-h-[52px] flex-col items-center gap-1">
        <AnimatePresence mode="popLayout">
          {!revealed && (
            <motion.button
              key="reveal"
              type="button"
              className="link-btn"
              onClick={() => ref.current?.autoReveal()}
              exit={{ opacity: 0, y: -4 }}
            >
              {scratch.revealLink}
            </motion.button>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {revealed && (
            <motion.div
              key="continue"
              initial={{ opacity: 0, scale: 0.4, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 14, delay: 0.35 }}
              className="mt-2"
            >
              <HeartButton onClick={onNext}>{scratch.continue}</HeartButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  )
}
