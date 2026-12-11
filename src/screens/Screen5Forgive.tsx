import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Card } from '../components/Card'
import { HeartButton } from '../components/HeartButton'
import { HopefulCat } from '../components/illustrations/HopefulCat'
import { SadBunny } from '../components/illustrations/SadBunny'
import { SadCat } from '../components/illustrations/SadCat'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { sound } from '../lib/audio'
import { heartConfetti } from '../lib/confetti'
import { canHover } from '../lib/env'
import { clampToViewport, forgiveScale, notYetScale, pick } from '../lib/forgive'
import { vibrate } from '../lib/haptics'
import { emitHeartsFrom } from '../lib/hearts'
import { useStory } from '../lib/storyContext'
import type { ScreenProps } from './types'

const CHARACTERS = [
  () => <SadCat className="h-[132px] w-auto" mood="hug" />,
  () => <SadBunny className="h-[132px] w-auto" />,
  () => <HopefulCat className="h-[132px] w-auto" />,
  () => <SadCat className="h-[132px] w-auto" mood="teary" label="A cat tearing up" />,
  () => <SadCat className="h-[132px] w-auto" mood="resting" />,
]

const BASE_H = 44

export function Screen5Forgive({ index, onNext }: ScreenProps) {
  const { forgive } = useStory()
  const reduced = useReducedMotion()
  const [count, setCount] = useState(0)
  const [done, setDone] = useState(false)
  const [dodge, setDodge] = useState({ x: 0, y: 0 })
  const [vw, setVw] = useState(() => window.innerWidth)
  const [baseW, setBaseW] = useState(0)
  const dodgedAt = useRef(-1)
  const forgiveRef = useRef<HTMLButtonElement>(null)
  const notYetRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const pill = forgiveRef.current?.querySelector<HTMLElement>('.pill')
    if (pill) setBaseW(pill.offsetWidth)
  }, [])

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const fScale = clampToViewport(forgiveScale(count), baseW, vw)
  const nScale = notYetScale(count)
  const charIndex = Math.min(count, CHARACTERS.length - 1)
  const Character = CHARACTERS[charIndex]

  const onNotYet = () => {
    if (done) return
    setCount((c) => c + 1)
    setDodge({ x: 0, y: 0 })
    vibrate(6)
  }

  /** From the 3rd attempt, on desktop, hop away once per attempt – never unclickable. */
  const onNotYetEnter = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== 'mouse' || !canHover() || count < 2 || dodgedAt.current === count) return
    dodgedAt.current = count
    const r = e.currentTarget.getBoundingClientRect()
    const dirX = Math.random() < 0.5 ? -1 : 1
    let dx = dirX * (50 + Math.random() * 30)
    const dy = (Math.random() - 0.5) * 30
    if (r.left + dx < 8 || r.right + dx > window.innerWidth - 8) dx = -dx
    const minX = 8 - r.left
    const maxX = window.innerWidth - 8 - r.right
    setDodge({ x: dodge.x + Math.max(minX, Math.min(maxX, dx)), y: dy })
  }

  const onForgive = () => {
    if (done) return
    setDone(true)
    heartConfetti()
    sound.arpeggio()
    vibrate([30, 40, 30])
    emitHeartsFrom(forgiveRef.current, { count: 18, ring: true, spread: 140 })
    window.setTimeout(onNext, reduced ? 500 : 1300)
  }

  return (
    <Card index={index}>
      <h1 className="title">{forgive.title}</h1>

      <div className="panel panel-lavender relative mt-3 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={charIndex}
            initial={{ opacity: 0, scaleX: 1.25, scaleY: 0.7, y: 10 }}
            animate={{ opacity: 1, scaleX: 1, scaleY: 1, y: 0 }}
            exit={{ opacity: 0, scaleX: 0.85, scaleY: 1.15, y: -6 }}
            transition={{ type: 'spring', stiffness: 380, damping: 15 }}
            style={{ originY: 1 }}
          >
            <Character />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-3 min-h-[24px]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={Math.min(count, forgive.messages.length - 1)}
            className="body-text"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            {pick(forgive.messages, count)}
          </motion.p>
        </AnimatePresence>
      </div>

      <motion.div
        className="relative mt-2 flex items-center justify-center"
        animate={{ height: BASE_H * fScale + 10 }}
        transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      >
        {/* glow that grows with every "Not yet" */}
        <motion.span
          aria-hidden="true"
          className="forgive-glow absolute left-1/2 top-1/2 h-12 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full"
          animate={{
            opacity: Math.min(0.9, 0.2 + count * 0.17),
            scale: reduced ? fScale : [fScale * 0.95, fScale * 1.1, fScale * 0.95],
          }}
          transition={{ scale: { duration: 1.8, repeat: Infinity }, opacity: { duration: 0.4 } }}
        />
        <motion.div
          key={count}
          animate={count > 0 && !reduced ? { rotate: [0, -4, 4, -2, 1, 0] } : { rotate: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <HeartButton
            ref={forgiveRef}
            tone="pink"
            size="lg"
            scale={fScale}
            hearts={6}
            onClick={onForgive}
            data-testid="forgive"
            pillClassName="forgive-pill"
          >
            {forgive.forgiveLabel}
          </HeartButton>
        </motion.div>
      </motion.div>

      <motion.div
        className="mt-1 flex justify-center"
        animate={{ x: dodge.x, y: dodge.y }}
        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
      >
        <HeartButton
          ref={notYetRef}
          tone="lavender"
          size="sm"
          scale={nScale}
          hearts={0}
          onClick={onNotYet}
          onPointerEnter={onNotYetEnter}
          data-testid="not-yet"
          aria-label={`${pick(forgive.notYetLabels, count)} (not yet)`}
        >
          {pick(forgive.notYetLabels, count)}
        </HeartButton>
      </motion.div>
    </Card>
  )
}
