import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { HeartButton } from '../components/HeartButton'
import { HappyCat } from '../components/illustrations/HappyCat'
import { Lily } from '../components/illustrations/Lily'
import { PaperClip } from '../components/illustrations/PaperClip'
import { Typewriter } from '../components/Typewriter'
import { emitHeartsFrom } from '../lib/hearts'
import { seeded } from '../lib/scratch'
import { useStory } from '../lib/storyContext'

/** Irregular torn-paper outline in a 300×240 box. */
function tornPath(seed: number, inset = 0) {
  const rnd = seeded(seed)
  const W = 300
  const H = 240
  const pts: [number, number][] = []
  const j = (amp: number) => (rnd() - 0.5) * amp
  const step = 9
  for (let x = 6; x <= W - 6; x += step) pts.push([x, 6 + inset + Math.abs(j(9))])
  for (let y = 6; y <= H - 6; y += step) pts.push([W - 6 - inset - Math.abs(j(8)), y])
  for (let x = W - 6; x >= 6; x -= step) pts.push([x, H - 6 - inset - Math.abs(j(10))])
  for (let y = H - 6; y >= 6; y -= step) pts.push([6 + inset + Math.abs(j(8)), y])
  return 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ' Z'
}

export function Screen6Letter({ onReplay }: { onReplay: () => void }) {
  const { letter } = useStory()
  const [skip, setSkip] = useState(false)
  const [typed, setTyped] = useState(false)
  const letterRef = useRef<HTMLDivElement>(null)
  const outer = useMemo(() => tornPath(3), [])
  const inner = useMemo(() => tornPath(9, 3), [])

  useEffect(() => {
    const t = window.setTimeout(() => {
      emitHeartsFrom(letterRef.current, { count: 22, ring: true, spread: 190 })
      emitHeartsFrom(letterRef.current, { count: 10, spread: 120 })
    }, 450)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <div className="flex w-[90vw] max-w-[380px] flex-col items-center">
      <motion.h1
        className="title mb-8 px-2 text-[30px]"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {letter.title}
      </motion.h1>

      <motion.div
        ref={letterRef}
        className="relative w-full cursor-pointer select-none"
        initial={{ y: -70, rotate: -3, opacity: 0 }}
        animate={{ y: 0, rotate: -1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 150, damping: 11, mass: 0.9, delay: 0.2 }}
        onClick={() => setSkip(true)}
        data-testid="letter"
      >
        {/* pink watercolour backing */}
        <svg className="absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)]" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="4" />
              <feDisplacementMap in="SourceGraphic" scale="5" />
              <feGaussianBlur stdDeviation="0.6" />
            </filter>
          </defs>
          <path d="M8 12 C30 2 70 6 92 10 C98 40 96 70 90 92 C60 98 30 96 6 90 C2 60 4 35 8 12 Z" fill="#F2B6CE" opacity="0.55" filter="url(#wc)" transform="rotate(3 50 50)" />
          <path d="M14 20 C40 14 70 16 88 22 C90 50 88 74 84 86 C56 90 30 88 12 84 C10 60 10 40 14 20 Z" fill="#EFA7C4" opacity="0.35" filter="url(#wc)" />
        </svg>

        {/* torn parchment */}
        <svg className="absolute inset-0 h-full w-full drop-shadow-[0_8px_14px_rgba(160,110,120,.25)]" viewBox="0 0 300 240" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="parch" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="2" result="n" />
              <feColorMatrix in="n" values="0 0 0 0 0.55 0 0 0 0 0.45 0 0 0 0 0.35 0 0 0 0.22 0" result="g" />
              <feComposite in="g" in2="SourceGraphic" operator="in" result="gr" />
              <feMerge>
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="gr" />
              </feMerge>
            </filter>
            <radialGradient id="parch-fill" cx="45%" cy="40%" r="75%">
              <stop offset="0%" stopColor="#F3EAD9" />
              <stop offset="80%" stopColor="#E6D8BF" />
              <stop offset="100%" stopColor="#D8C5A4" />
            </radialGradient>
          </defs>
          <path d={outer} fill="#FFFDF8" />
          <path d={inner} fill="url(#parch-fill)" filter="url(#parch)" stroke="#CDB894" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="absolute top-1 right-8 h-16 w-6 rotate-[8deg]">
          <PaperClip className="h-full w-full" />
        </div>
        <motion.div
          className="absolute -bottom-9 -right-7 h-28 w-28"
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.8, type: 'spring', stiffness: 200, damping: 12 }}
        >
          <Lily className="h-full w-full" />
        </motion.div>

        <div className="letter-text relative px-9 pb-12 pt-9">
          <Typewriter text={letter.body} skip={skip} speed={35} startDelay={900} onDone={() => setTyped(true)} />
        </div>
      </motion.div>

      <div className="mt-12 flex w-full items-end justify-between px-2">
        <motion.div
          className="h-16 w-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: typed ? 1 : 0, y: typed ? 0 : 20 }}
          transition={{ type: 'spring', stiffness: 200, damping: 14 }}
        >
          <HappyCat className="h-full w-full" />
        </motion.div>
        <HeartButton size="sm" onClick={onReplay}>
          {letter.replay}
        </HeartButton>
        <div className="h-16 w-16" />
      </div>
      {!typed && !skip && <p className="subtitle mt-2 opacity-70">{letter.skipHint}</p>}
    </div>
  )
}
