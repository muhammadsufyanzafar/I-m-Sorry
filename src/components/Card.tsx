import clsx from 'clsx'
import { motion, useSpring, useTransform } from 'framer-motion'
import type { ReactNode } from 'react'
import { pointerX, pointerY } from '../hooks/usePointerField'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Flower } from './illustrations/Sparkle'
import { ProgressDots } from './ProgressDots'
import { WashiTape } from './WashiTape'

interface Props {
  children: ReactNode
  index: number
  /** 3D tilt toward the pointer (off on the scratch screen so strokes stay precise). */
  tilt?: boolean
  className?: string
}

/** The cream paper card every screen lives on: tape, flower, breathing + tilt. */
export function Card({ children, index, tilt = true, className }: Props) {
  const reduced = useReducedMotion()
  const active = tilt && !reduced
  const rx = useSpring(useTransform(pointerY, (v) => (active ? -v * 6 : 0)), { stiffness: 120, damping: 18 })
  const ry = useSpring(useTransform(pointerX, (v) => (active ? v * 6 : 0)), { stiffness: 120, damping: 18 })

  return (
    <motion.div className="relative w-[85vw] max-w-[360px]" style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}>
      <motion.div
        className={clsx('paper-card relative rounded-[18px] px-5 pb-4 pt-6 sm:px-6', className)}
        animate={reduced ? undefined : { scale: [1, 1.01, 1] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <WashiTape className="-top-2.5 right-6 h-[22px] w-[74px]" />
        <motion.div
          className="absolute -left-3 -top-3 h-9 w-9"
          animate={reduced ? undefined : { rotate: [0, 12, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Flower className="h-full w-full drop-shadow-sm" />
        </motion.div>
        {children}
        <ProgressDots index={index} />
      </motion.div>
    </motion.div>
  )
}
