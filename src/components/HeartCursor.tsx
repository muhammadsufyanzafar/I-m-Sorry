import { useEffect, useRef } from 'react'
import { canHover, prefersReducedMotion } from '../lib/env'

const HEART =
  '<svg viewBox="0 0 24 22" width="100%" height="100%"><path d="M12 20.5s-8.6-5.2-10.6-10.1C-0.1 6.2 2.6 1.5 7 1.5c2.4 0 4 1.3 5 3 1-1.7 2.6-3 5-3 4.4 0 7.1 4.7 5.6 8.9-2 4.9-10.6 10.1-10.6 10.1Z" fill="#E57FA9" stroke="#fff" stroke-width="1.6"/></svg>'

/** Desktop-only pink heart cursor that leaves a short trail of fading mini hearts. */
export function HeartCursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !canHover() || prefersReducedMotion()) return
    document.documentElement.classList.add('heart-cursor')
    el.innerHTML = HEART

    let x = -100
    let y = -100
    let raf = 0
    let lastTrail = 0
    let hovering = false

    const render = () => {
      raf = 0
      el.style.transform = `translate3d(${x - 9}px, ${y - 8}px, 0) scale(${hovering ? 1.35 : 1})`
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x = e.clientX
      y = e.clientY
      el.style.opacity = '1'
      hovering = !!(e.target as Element | null)?.closest?.('button, a, canvas, [role="button"]')
      if (!raf) raf = requestAnimationFrame(render)
      const now = performance.now()
      if (now - lastTrail > 55) {
        lastTrail = now
        const t = document.createElement('div')
        t.className = 'cursor-trail'
        t.innerHTML = HEART
        t.style.left = `${x - 4}px`
        t.style.top = `${y - 3}px`
        t.addEventListener('animationend', () => t.remove())
        document.body.appendChild(t)
      }
    }
    const onLeave = () => {
      el.style.opacity = '0'
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.documentElement.classList.remove('heart-cursor')
      document.querySelectorAll('.cursor-trail').forEach((n) => n.remove())
    }
  }, [])

  return <div ref={ref} className="heart-cursor-dot" aria-hidden="true" />
}
