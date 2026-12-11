import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, type Ref } from 'react'
import { sound } from '../lib/audio'
import { vibrate } from '../lib/haptics'
import { emitHearts } from '../lib/hearts'

export type ButtonTone = 'pink' | 'lavender' | 'peach'

interface Props {
  children: ReactNode
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void
  onPointerEnter?: (e: PointerEvent<HTMLButtonElement>) => void
  tone?: ButtonTone
  size?: 'sm' | 'md' | 'lg'
  /** Visual scale of the pill; the 44px hit area stays put. */
  scale?: number
  hearts?: number
  className?: string
  pillClassName?: string
  pillStyle?: CSSProperties
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
  'aria-label'?: string
  'data-testid'?: string
}

let rippleId = 0

/** Pastel pill button: hover lift, press squish, ripple + little hearts popping out. */
export function HeartButton({
  children,
  onClick,
  onPointerEnter,
  tone = 'pink',
  size = 'md',
  scale = 1,
  hearts = 4,
  className,
  pillClassName,
  pillStyle,
  disabled,
  ref,
  ...rest
}: Props) {
  const pillRef = useRef<HTMLSpanElement>(null)
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([])

  const addRipple = (clientX: number, clientY: number) => {
    const r = pillRef.current?.getBoundingClientRect()
    if (!r) return
    const id = ++rippleId
    // ripple coordinates are in the pill's untransformed space
    const sx = pillRef.current!.offsetWidth / r.width || 1
    const sy = pillRef.current!.offsetHeight / r.height || 1
    setRipples((list) => [...list.slice(-3), { id, x: (clientX - r.left) * sx, y: (clientY - r.top) * sy }])
  }

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return
    let { clientX, clientY } = e
    // keyboard activation (Enter/Space) → use the centre of the pill
    if (e.detail === 0 || (clientX === 0 && clientY === 0)) {
      const r = pillRef.current?.getBoundingClientRect()
      if (r) {
        clientX = r.left + r.width / 2
        clientY = r.top + r.height / 2
      }
    }
    addRipple(clientX, clientY)
    if (hearts > 0) emitHearts(clientX, clientY, { count: hearts, spread: 46 })
    sound.pop()
    vibrate(8)
    onClick?.(e)
  }

  return (
    <motion.button
      ref={ref}
      type="button"
      className={clsx('heart-btn group relative inline-grid min-h-11 min-w-11 place-items-center', className)}
      onClick={handleClick}
      onPointerEnter={onPointerEnter}
      disabled={disabled}
      initial="rest"
      animate="rest"
      whileHover={disabled ? undefined : 'hover'}
      whileTap={disabled ? undefined : 'tap'}
      {...rest}
    >
      <motion.span className="block" animate={{ scale }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
        <motion.span
          ref={pillRef}
          className={clsx('pill', `pill-${tone}`, `pill-${size}`, pillClassName)}
          style={pillStyle}
          variants={{
            rest: { y: 0, scale: 1 },
            hover: { y: -2, scale: 1 },
            tap: { y: 0, scale: 0.94 },
          }}
          transition={{ type: 'spring', stiffness: 500, damping: 22 }}
        >
          <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
            <AnimatePresence>
              {ripples.map((r) => (
                <motion.span
                  key={r.id}
                  className="absolute block h-10 w-10 rounded-full bg-white"
                  style={{ left: r.x - 20, top: r.y - 20 }}
                  initial={{ scale: 0, opacity: 0.55 }}
                  animate={{ scale: 6, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  onAnimationComplete={() => setRipples((list) => list.filter((x) => x.id !== r.id))}
                />
              ))}
            </AnimatePresence>
          </span>
          <span className="relative">{children}</span>
        </motion.span>
      </motion.span>
    </motion.button>
  )
}
