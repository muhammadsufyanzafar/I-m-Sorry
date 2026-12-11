import clsx from 'clsx'
import { motion } from 'framer-motion'
import { useEffect, useState, type MouseEvent } from 'react'
import { Card } from '../components/Card'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { sound } from '../lib/audio'
import { vibrate } from '../lib/haptics'
import { emitHearts } from '../lib/hearts'
import { useStory } from '../lib/storyContext'
import type { ScreenProps } from './types'

const TONES = ['peach', 'pink', 'lavender'] as const

export function Screen4LittleThings({ index, onNext }: ScreenProps) {
  const { littleThings } = useStory()
  const reduced = useReducedMotion()
  const [open, setOpen] = useState<boolean[]>(() => littleThings.notes.map(() => false))
  // once a flip settles we drop the 3D transform so the text renders crisp
  const [flat, setFlat] = useState<boolean[]>(() => littleThings.notes.map(() => false))
  const count = open.filter(Boolean).length
  const allOpen = count === open.length

  useEffect(() => {
    if (!allOpen) return
    const t = window.setTimeout(onNext, 900)
    return () => window.clearTimeout(t)
  }, [allOpen, onNext])

  const flip = (i: number, e: MouseEvent<HTMLButtonElement>) => {
    if (open[i]) return
    let { clientX: x, clientY: y } = e
    if (e.detail === 0) {
      const r = e.currentTarget.getBoundingClientRect()
      x = r.left + r.width / 2
      y = r.top + r.height / 2
    }
    emitHearts(x, y, { count: 7, spread: 60 })
    sound.pop()
    vibrate(10)
    setOpen((o) => o.map((v, j) => (j === i ? true : v)))
  }

  return (
    <Card index={index}>
      <h1 className="title">{littleThings.title}</h1>
      <p className="subtitle mb-4">{littleThings.subtitle}</p>

      <div className="flex flex-col gap-3" style={{ perspective: 700 }}>
        {littleThings.notes.map((note, i) => (
          <motion.button
            key={i}
            type="button"
            data-testid={`note-${i}`}
            aria-label={open[i] ? note : `Open little note ${i + 1}`}
            aria-pressed={open[i]}
            onClick={(e) => flip(i, e)}
            className="note-flip relative grid min-h-12 w-full"
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: !open[i] && !reduced ? [1, 1.03, 1] : 1,
            }}
            transition={{
              opacity: { delay: 0.15 + i * 0.1 },
              y: { delay: 0.15 + i * 0.1, type: 'spring', stiffness: 260, damping: 20 },
              scale: { duration: 1.6, repeat: open[i] ? 0 : Infinity, delay: i * 0.25 },
            }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
          >
            <motion.span
              className={clsx('relative col-start-1 row-start-1 grid', !flat[i] && 'note-inner')}
              animate={{ rotateX: flat[i] ? 0 : open[i] ? 180 : 0 }}
              transition={flat[i] ? { duration: 0 } : reduced ? { duration: 0.2 } : { type: 'spring', stiffness: 200, damping: 13 }}
              onAnimationComplete={() => {
                if (open[i] && !flat[i]) setFlat((f) => f.map((v, j) => (j === i ? true : v)))
              }}
            >
              {!flat[i] && (
                <span className={clsx('note-face pill', `pill-${TONES[i % 3]}`, 'w-full justify-center text-lg')} aria-hidden="true">
                  ♥
                </span>
              )}
              <span
                className={clsx(
                  'note-face pill',
                  !flat[i] && 'note-back',
                  `pill-${TONES[i % 3]}`,
                  'w-full justify-center text-[13px] leading-snug',
                )}
                aria-hidden={!open[i]}
              >
                {note}
              </span>
            </motion.span>
          </motion.button>
        ))}
      </div>

      <p className="subtitle mt-3" aria-live="polite">
        {count}/{open.length} ♥
      </p>
    </Card>
  )
}
