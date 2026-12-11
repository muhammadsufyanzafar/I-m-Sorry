import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { particleFactor, prefersReducedMotion } from '../lib/env'
import { getHeartIntensity, onHeartBurst, onHeartIntensity, type HeartIntensity } from '../lib/hearts'

interface Heart {
  id: number
  kind: 'rise' | 'burst'
  style: CSSProperties
  color: string
  size: number
}

const COLORS = ['#EFA7C4', '#D987AE', '#F5C2D2', '#CDB8EE', '#F6C6AE', '#E57FA9']
const MAX = 90
let uid = 0
const rand = (a: number, b: number) => a + Math.random() * (b - a)

/** Fixed layer of hearts: ambient risers from the bottom + bursts from anywhere. */
export function FloatingHearts() {
  const [hearts, setHearts] = useState<Heart[]>([])
  const [level, setLevel] = useState<HeartIntensity>(getHeartIntensity())
  const reduced = useRef(prefersReducedMotion())

  const push = (list: Heart[]) => setHearts((h) => [...h, ...list].slice(-MAX))
  const remove = (id: number) => setHearts((h) => h.filter((x) => x.id !== id))

  // bursts
  useEffect(
    () =>
      onHeartBurst((x, y, { count = 6, ring = false, spread = 70 }) => {
        const n = Math.max(1, Math.round(count * particleFactor()))
        const list: Heart[] = []
        for (let i = 0; i < n; i++) {
          const angle = ring ? (i / n) * Math.PI * 2 : rand(-Math.PI, 0) + rand(-0.4, 0.4)
          const dist = ring ? spread * rand(0.9, 1.15) : spread * rand(0.5, 1.2)
          const size = rand(9, 16)
          list.push({
            id: ++uid,
            kind: 'burst',
            color: COLORS[(Math.random() * COLORS.length) | 0],
            size,
            style: {
              left: x,
              top: y,
              '--dx': `${Math.cos(angle) * dist}px`,
              '--dy': `${Math.sin(angle) * dist - (ring ? 0 : 10)}px`,
              '--r': `${rand(-35, 35)}deg`,
              animationDuration: `${rand(0.7, 1.1)}s`,
            } as CSSProperties,
          })
        }
        push(list)
      }),
    [],
  )

  useEffect(() => onHeartIntensity(setLevel), [])

  // ambient risers
  useEffect(() => {
    const f = particleFactor()
    const every = (level === 'high' ? 260 : 1900) / f
    const spawn = () => {
      if (document.hidden) return
      const size = level === 'high' ? rand(10, 22) : rand(8, 15)
      push([
        {
          id: ++uid,
          kind: 'rise',
          color: COLORS[(Math.random() * COLORS.length) | 0],
          size,
          style: {
            left: `${rand(2, 98)}%`,
            '--sway': `${rand(14, 34)}px`,
            '--r': `${rand(-20, 20)}deg`,
            '--o': `${level === 'high' ? rand(0.65, 0.95) : rand(0.35, 0.6)}`,
            animationDuration: `${reduced.current ? 6 : rand(7, 12)}s`,
          } as CSSProperties,
        },
      ])
    }
    if (level === 'high') for (let i = 0; i < 6 * f; i++) setTimeout(spawn, i * 90)
    const t = window.setInterval(spawn, every)
    return () => window.clearInterval(t)
  }, [level])

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className={h.kind === 'rise' ? 'heart-rise' : 'heart-burst'}
          style={h.style}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) remove(h.id)
          }}
        >
          <span className="heart-sway" style={{ width: h.size, height: h.size }}>
            <svg viewBox="0 0 24 22" width={h.size} height={h.size}>
              <path
                d="M12 20.5s-8.6-5.2-10.6-10.1C-0.1 6.2 2.6 1.5 7 1.5c2.4 0 4 1.3 5 3 1-1.7 2.6-3 5-3 4.4 0 7.1 4.7 5.6 8.9-2 4.9-10.6 10.1-10.6 10.1Z"
                fill={h.color}
              />
            </svg>
          </span>
        </span>
      ))}
    </div>
  )
}
