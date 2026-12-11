import { motion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import type { ReactNode } from 'react'
import { pointerX, pointerY } from '../hooks/usePointerField'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Bow } from './illustrations/Bow'
import { HeartShape, Sparkle } from './illustrations/Sparkle'

/**
 * Crumpled cream paper (SVG turbulence + diffuse lighting, rendered once as a
 * seamless tile) with slowly drifting pink doodles and a light parallax.
 */
const PAPER_TILE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'>
    <filter id='p' x='0' y='0' width='100%' height='100%'>
      <feTurbulence type='fractalNoise' baseFrequency='0.022' numOctaves='5' seed='11' stitchTiles='stitch' result='n'/>
      <feDiffuseLighting in='n' lighting-color='#fffaf3' surfaceScale='2.4' result='l'>
        <feDistantLight azimuth='225' elevation='52'/>
      </feDiffuseLighting>
    </filter>
    <rect width='420' height='420' filter='url(#p)'/>
  </svg>`,
)}")`

const GRAIN_TILE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'>
    <filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.35 0 0 0 0 0.35 0 0 0 0.5 0'/></filter>
    <rect width='160' height='160' filter='url(#g)' opacity='0.35'/>
  </svg>`,
)}")`

interface DoodleProps {
  x: string
  y: string
  size: number
  depth: number
  duration: number
  delay?: number
  rotate?: number
  px: MotionValue<number>
  py: MotionValue<number>
  children: ReactNode
  reduced: boolean
}

function Doodle({ x, y, size, depth, duration, delay = 0, rotate = 0, px, py, children, reduced }: DoodleProps) {
  const tx = useTransform(px, (v) => v * depth * -14)
  const ty = useTransform(py, (v) => v * depth * -14)
  return (
    <motion.div className="absolute" style={{ left: x, top: y, width: size, height: size, x: tx, y: ty }}>
      <motion.div
        className="h-full w-full"
        initial={{ rotate }}
        animate={reduced ? undefined : { y: [0, -8, 0, 5, 0], rotate: [rotate, rotate + 6, rotate, rotate - 5, rotate] }}
        transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

const DOTS = [
  ['8%', '22%'], ['26%', '9%'], ['70%', '6%'], ['91%', '30%'], ['5%', '58%'], ['94%', '62%'],
  ['18%', '78%'], ['80%', '84%'], ['48%', '4%'], ['60%', '92%'], ['35%', '88%'], ['88%', '12%'],
] as const

export function Background() {
  const reduced = useReducedMotion()
  const px = useSpring(pointerX, { stiffness: 40, damping: 18 })
  const py = useSpring(pointerY, { stiffness: 40, damping: 18 })
  const common = { px, py, reduced }

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: 'var(--paper)' }} />
      <div
        className="absolute inset-0"
        style={{ backgroundImage: PAPER_TILE, backgroundSize: '420px 420px', mixBlendMode: 'multiply', opacity: 0.55 }}
      />
      <div className="absolute inset-0" style={{ backgroundImage: GRAIN_TILE, mixBlendMode: 'multiply', opacity: 0.5 }} />
      {/* rosy blotches like a watercolour wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 45% 35% at 12% 10%, rgba(239,167,196,.28), transparent 70%),' +
            'radial-gradient(ellipse 40% 30% at 90% 85%, rgba(239,167,196,.22), transparent 70%),' +
            'radial-gradient(ellipse 35% 30% at 85% 15%, rgba(205,184,238,.18), transparent 70%),' +
            'radial-gradient(ellipse 50% 30% at 20% 95%, rgba(246,198,174,.2), transparent 70%)',
        }}
      />

      {/* big bow, top-left */}
      <Doodle x="-3%" y="-1%" size={150} depth={0.6} duration={11} rotate={-12} {...common}>
        <Bow className="h-full w-full opacity-35" />
      </Doodle>

      {/* small bows along the bottom edge */}
      {[
        ['6%', 'calc(100% - 70px)', 64, -8],
        ['32%', 'calc(100% - 52px)', 48, 10],
        ['58%', 'calc(100% - 66px)', 60, -4],
        ['84%', 'calc(100% - 50px)', 52, 12],
      ].map(([x, y, s, r], i) => (
        <Doodle key={`b${i}`} x={x as string} y={y as string} size={s as number} depth={0.9} duration={8 + i} delay={i * 0.6} rotate={r as number} {...common}>
          <Bow className="h-full w-full opacity-40" variant="filled" />
        </Doodle>
      ))}

      {/* sparkles */}
      {[
        ['78%', '18%', 26, 7], ['14%', '40%', 18, 9], ['88%', '48%', 22, 6.5], ['40%', '14%', 16, 10],
        ['66%', '72%', 20, 8], ['8%', '86%', 14, 12], ['54%', '30%', 12, 9.5],
      ].map(([x, y, s, d], i) => (
        <Doodle key={`s${i}`} x={x as string} y={y as string} size={s as number} depth={1.2} duration={d as number} delay={i * 0.4} {...common}>
          <Sparkle className="h-full w-full opacity-35" color="#E79BBE" />
        </Doodle>
      ))}

      {/* hearts */}
      {[
        ['20%', '24%', 14, 9], ['74%', '36%', 12, 7], ['92%', '76%', 16, 11], ['30%', '66%', 12, 8], ['62%', '10%', 10, 10],
      ].map(([x, y, s, d], i) => (
        <Doodle key={`h${i}`} x={x as string} y={y as string} size={s as number} depth={1.5} duration={d as number} delay={i * 0.7} rotate={i * 9 - 18} {...common}>
          <HeartShape className="h-full w-full opacity-30" filled={i % 2 === 0} color="#E79BBE" />
        </Doodle>
      ))}

      {/* soft grey-blue dots */}
      {DOTS.map(([x, y], i) => (
        <Doodle key={`d${i}`} x={x} y={y} size={i % 3 === 0 ? 7 : 5} depth={0.4} duration={10 + (i % 4)} delay={i * 0.3} {...common}>
          <div className="h-full w-full rounded-full" style={{ background: '#AFB6C8', opacity: 0.45 }} />
        </Doodle>
      ))}
    </div>
  )
}
