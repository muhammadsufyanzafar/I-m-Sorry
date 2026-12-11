import { motion } from 'framer-motion'
import { Card } from '../components/Card'
import { HeartButton } from '../components/HeartButton'
import { SadCat } from '../components/illustrations/SadCat'
import { useStory } from '../lib/storyContext'
import type { ScreenProps } from './types'

export function Screen2Hey({ index, onNext }: ScreenProps) {
  const { hey } = useStory()
  return (
    <Card index={index}>
      <div className="panel panel-pink">
        <SadCat className="h-[132px] w-auto" mood="hug" />
      </div>
      <motion.h1
        className="title mt-4"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        {hey.title}
      </motion.h1>
      <motion.p
        className="body-text mx-auto mt-1 max-w-[270px]"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        {hey.text}
      </motion.p>
      <motion.div
        className="mt-3 flex justify-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7, type: 'spring', stiffness: 300, damping: 16 }}
      >
        <HeartButton onClick={onNext}>{hey.button}</HeartButton>
      </motion.div>
    </Card>
  )
}
