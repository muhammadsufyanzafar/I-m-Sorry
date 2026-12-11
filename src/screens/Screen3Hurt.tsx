import { motion } from 'framer-motion'
import { Card } from '../components/Card'
import { HeartButton } from '../components/HeartButton'
import { SadBunny } from '../components/illustrations/SadBunny'
import { useStory } from '../lib/storyContext'
import type { ScreenProps } from './types'

export function Screen3Hurt({ index, onNext }: ScreenProps) {
  const { hurt } = useStory()
  const words = hurt.text.split(' ')
  const doneAt = 0.35 + words.length * 0.04

  return (
    <Card index={index}>
      <div className="panel panel-lavender">
        <SadBunny className="h-[134px] w-auto" />
      </div>
      <p className="body-text mx-auto mt-4 max-w-[260px]">
        <span className="sr-only">{hurt.text}</span>
        {words.map((w, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="mr-[0.28em] inline-block"
            initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.35 + i * 0.04, duration: 0.35 }}
          >
            {w}
          </motion.span>
        ))}
      </p>
      <motion.div
        className="mt-3 flex justify-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: doneAt + 0.15, type: 'spring', stiffness: 300, damping: 16 }}
      >
        <HeartButton tone="lavender" size="sm" onClick={onNext}>
          {hurt.button}
        </HeartButton>
      </motion.div>
    </Card>
  )
}
