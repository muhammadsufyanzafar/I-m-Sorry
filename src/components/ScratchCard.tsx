import { motion } from 'framer-motion'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { sound } from '../lib/audio'
import { particleFactor, prefersReducedMotion } from '../lib/env'
import { vibrate } from '../lib/haptics'
import { emitHearts } from '../lib/hearts'
import { clearedFraction, seeded, zigZagPath } from '../lib/scratch'

export interface ScratchHandle {
  autoReveal: () => void
}

interface Props {
  hiddenText: string
  layerText: string
  threshold?: number
  onReveal: () => void
  ref?: Ref<ScratchHandle>
}

const BRUSH = 40
const AUTO_BRUSH = 48
const SAMPLE_W = 64
const SAMPLE_H = 24
const FX_PAD = 24
const FX_BOTTOM = 70
const GLITTER = ['#FFFFFF', '#FFE6F1', '#F7B6D2', '#D9C8F5', '#FFE3A8']

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  color: string
  star: boolean
}

function drawStar(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath()
  c.moveTo(x, y - r)
  c.quadraticCurveTo(x, y, x + r, y)
  c.quadraticCurveTo(x, y, x, y + r)
  c.quadraticCurveTo(x, y, x - r, y)
  c.quadraticCurveTo(x, y, x, y - r)
  c.fill()
}

const cssVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback

/**
 * Canvas scratch-to-reveal. The scratched strokes live in an offscreen *mask*;
 * every frame the visible layer = gradient + twinkles, minus the mask.
 */
export function ScratchCard({ hiddenText, layerText, threshold = 0.55, onReveal, ref }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fxRef = useRef<HTMLCanvasElement>(null)
  const autoRef = useRef<() => void>(() => {})
  const onRevealRef = useRef(onReveal)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    onRevealRef.current = onReveal
  })

  useImperativeHandle(ref, () => ({ autoReveal: () => autoRef.current() }), [])

  useEffect(() => {
    const wrap = wrapRef.current!
    const canvas = canvasRef.current!
    const fx = fxRef.current!
    const ctx = canvas.getContext('2d')
    const fctx = fx.getContext('2d')
    if (!ctx || !fctx) return

    const sample = document.createElement('canvas')
    sample.width = SAMPLE_W
    sample.height = SAMPLE_H
    const sctx = sample.getContext('2d', { willReadFrequently: true })!
    const reduced = prefersReducedMotion()
    const pf = particleFactor()

    const st = {
      w: 0,
      h: 0,
      dpr: 1,
      base: null as HTMLCanvasElement | null,
      mask: null as HTMLCanvasElement | null,
      drawing: false,
      last: null as { x: number; y: number } | null,
      dirty: false,
      revealed: false,
      auto: false,
      brush: null as { x: number; y: number } | null,
      particles: [] as Particle[],
      twinkles: [] as { x: number; y: number; r: number; phase: number; speed: number }[],
      lastVibe: 0,
    }
    let alive = true
    let raf = 0
    let autoRaf = 0

    const make = (w: number, h: number) => {
      const c = document.createElement('canvas')
      c.width = Math.max(1, Math.round(w))
      c.height = Math.max(1, Math.round(h))
      return c
    }

    function drawBase() {
      const { w, h, dpr } = st
      const base = make(w * dpr, h * dpr)
      const b = base.getContext('2d')!
      b.scale(dpr, dpr)
      const g = b.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, cssVar('--lavender', '#CDB8EE'))
      g.addColorStop(0.5, cssVar('--pink', '#EFA7C4'))
      g.addColorStop(1, cssVar('--peach', '#F6C6AE'))
      b.fillStyle = g
      b.fillRect(0, 0, w, h)
      const sheen = b.createLinearGradient(0, 0, 0, h)
      sheen.addColorStop(0, 'rgba(255,255,255,.32)')
      sheen.addColorStop(0.55, 'rgba(255,255,255,0)')
      b.fillStyle = sheen
      b.fillRect(0, 0, w, h)
      const rnd = seeded(7)
      for (let i = 0; i < 48; i++) {
        b.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.5})`
        b.beginPath()
        b.arc(rnd() * w, rnd() * h, 0.6 + rnd() * 1.3, 0, Math.PI * 2)
        b.fill()
      }
      b.font = '600 24px "Dancing Script", cursive'
      b.textAlign = 'center'
      b.textBaseline = 'middle'
      b.shadowColor = 'rgba(160,120,200,.55)'
      b.shadowBlur = 6
      b.fillStyle = 'rgba(255,255,255,.92)'
      b.fillText(layerText, w / 2, h / 2)
      st.base = base
    }

    function resize() {
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      if (!w || !h) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const old = st.mask
      Object.assign(st, { w, h, dpr })
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const mask = make(w * dpr, h * dpr)
      if (old) mask.getContext('2d')!.drawImage(old, 0, 0, mask.width, mask.height)
      st.mask = mask
      fx.width = Math.round((w + FX_PAD * 2) * dpr)
      fx.height = Math.round((h + FX_PAD + FX_BOTTOM) * dpr)
      const rnd = seeded(42)
      st.twinkles = Array.from({ length: 14 }, () => ({
        x: rnd() * w,
        y: rnd() * h,
        r: 2.5 + rnd() * 3,
        phase: rnd() * Math.PI * 2,
        speed: 1.5 + rnd() * 2.5,
      }))
      drawBase()
      render(performance.now())
    }

    function render(t: number) {
      if (!st.base || !st.mask) return
      ctx!.setTransform(1, 0, 0, 1, 0, 0)
      ctx!.globalCompositeOperation = 'source-over'
      ctx!.clearRect(0, 0, canvas.width, canvas.height)
      ctx!.drawImage(st.base, 0, 0)
      ctx!.setTransform(st.dpr, 0, 0, st.dpr, 0, 0)
      for (const tw of st.twinkles) {
        const a = reduced ? 0.7 : (Math.sin((t / 1000) * tw.speed + tw.phase) + 1) / 2
        ctx!.fillStyle = `rgba(255,255,255,${(a * 0.95).toFixed(3)})`
        drawStar(ctx!, tw.x, tw.y, tw.r * (0.5 + a * 0.7))
      }
      ctx!.setTransform(1, 0, 0, 1, 0, 0)
      ctx!.globalCompositeOperation = 'destination-out'
      ctx!.drawImage(st.mask, 0, 0)
      ctx!.globalCompositeOperation = 'source-over'
    }

    function drawFx(dt: number) {
      const { dpr } = st
      fctx!.setTransform(1, 0, 0, 1, 0, 0)
      fctx!.clearRect(0, 0, fx.width, fx.height)
      fctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      const k = dt / 16.7
      st.particles = st.particles.filter((p) => (p.life -= dt) > 0)
      for (const p of st.particles) {
        p.vy += 0.09 * k
        p.vx *= 0.985
        p.x += p.vx * k
        p.y += p.vy * k
        fctx!.globalAlpha = Math.max(0, p.life / p.max)
        fctx!.fillStyle = p.color
        if (p.star) drawStar(fctx!, p.x + FX_PAD, p.y + FX_PAD, p.size * 1.6)
        else {
          fctx!.beginPath()
          fctx!.arc(p.x + FX_PAD, p.y + FX_PAD, p.size, 0, Math.PI * 2)
          fctx!.fill()
        }
      }
      if (st.brush) {
        const { x, y } = st.brush
        const g = fctx!.createRadialGradient(x + FX_PAD, y + FX_PAD, 0, x + FX_PAD, y + FX_PAD, 22)
        g.addColorStop(0, 'rgba(255,255,255,.95)')
        g.addColorStop(1, 'rgba(255,255,255,0)')
        fctx!.globalAlpha = 1
        fctx!.fillStyle = g
        fctx!.beginPath()
        fctx!.arc(x + FX_PAD, y + FX_PAD, 22, 0, Math.PI * 2)
        fctx!.fill()
        fctx!.fillStyle = '#F7A8C9'
        drawStar(fctx!, x + FX_PAD, y + FX_PAD, 9)
      }
      fctx!.globalAlpha = 1
    }

    function glitter(x: number, y: number, n: number) {
      const count = Math.max(1, Math.round(n * pf))
      for (let i = 0; i < count; i++) {
        const max = 500 + Math.random() * 500
        st.particles.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -Math.random() * 1.6,
          life: max,
          max,
          size: 0.9 + Math.random() * 1.6,
          color: GLITTER[(Math.random() * GLITTER.length) | 0],
          star: Math.random() < 0.35,
        })
      }
      if (st.particles.length > 140) st.particles.splice(0, st.particles.length - 140)
    }

    function stroke(a: { x: number; y: number }, b: { x: number; y: number }, width: number) {
      const m = st.mask!.getContext('2d')!
      m.setTransform(st.dpr, 0, 0, st.dpr, 0, 0)
      m.fillStyle = m.strokeStyle = '#000'
      m.lineCap = 'round'
      m.lineJoin = 'round'
      m.lineWidth = width
      if (a.x === b.x && a.y === b.y) {
        m.beginPath()
        m.arc(a.x, a.y, width / 2, 0, Math.PI * 2)
        m.fill()
      } else {
        m.beginPath()
        m.moveTo(a.x, a.y)
        m.lineTo(b.x, b.y)
        m.stroke()
      }
      st.dirty = true
    }

    function reveal() {
      if (st.revealed) return
      st.revealed = true
      st.drawing = false
      st.brush = null
      sound.scratchStop()
      sound.chime()
      vibrate([12, 40, 12])
      const r = wrap.getBoundingClientRect()
      emitHearts(r.left + r.width / 2, r.top + r.height / 2, { count: 16, ring: true, spread: 110 })
      emitHearts(r.left + r.width / 2, r.top + r.height / 2, { count: 8, spread: 80 })
      setRevealed(true)
      onRevealRef.current()
    }

    // ── main loop ───────────────────────────────────────────────────
    let lastT = performance.now()
    let lastPaint = 0
    const loop = (t: number) => {
      if (!alive) return
      raf = requestAnimationFrame(loop)
      const dt = Math.min(48, t - lastT)
      lastT = t
      const busy = st.drawing || st.auto || st.particles.length > 0 || st.brush
      if (!busy && (reduced || t - lastPaint < 33)) return
      lastPaint = t
      if (!st.revealed) render(t)
      drawFx(dt)
    }
    raf = requestAnimationFrame(loop)

    // ── coverage sampling ───────────────────────────────────────────
    const sampler = window.setInterval(() => {
      if (!st.dirty || st.revealed || !st.mask) return
      st.dirty = false
      sctx.clearRect(0, 0, SAMPLE_W, SAMPLE_H)
      sctx.drawImage(st.mask, 0, 0, SAMPLE_W, SAMPLE_H)
      const frac = clearedFraction(sctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data)
      if (frac >= threshold) reveal()
    }, 150)

    // ── pointer scratching ──────────────────────────────────────────
    const pos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return { x: ((e.clientX - r.left) * st.w) / r.width, y: ((e.clientY - r.top) * st.h) / r.height }
    }
    const onDown = (e: PointerEvent) => {
      if (st.revealed || st.auto) return
      e.preventDefault()
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
      st.drawing = true
      const p = pos(e)
      st.last = p
      stroke(p, p, BRUSH)
      glitter(p.x, p.y, 4)
      sound.scratchStart()
    }
    const onMove = (e: PointerEvent) => {
      if (!st.drawing || !st.last) return
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : []
      let dist = 0
      for (const ev of events.length ? events : [e]) {
        const p = pos(ev)
        dist += Math.hypot(p.x - st.last.x, p.y - st.last.y)
        stroke(st.last, p, BRUSH)
        st.last = p
      }
      sound.scratchLevel(dist / 14)
      if (dist > 2) glitter(st.last.x, st.last.y, Math.min(4, 1 + dist / 12))
      const now = performance.now()
      if (now - st.lastVibe > 90) {
        st.lastVibe = now
        vibrate(5)
      }
    }
    const onUp = () => {
      if (!st.drawing) return
      st.drawing = false
      st.last = null
      sound.scratchStop()
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('lostpointercapture', onUp)

    // ── "Reveal it for me": animated zig-zag sweep ──────────────────
    autoRef.current = () => {
      if (st.revealed || st.auto || !st.mask) return
      st.auto = true
      const pts = zigZagPath(st.w, st.h, AUTO_BRUSH)
      const segs = pts.slice(1).map((p, i) => ({ a: pts[i], b: p, len: Math.hypot(p.x - pts[i].x, p.y - pts[i].y) }))
      const total = segs.reduce((s, g) => s + g.len, 0)
      const at = (d: number) => {
        for (const g of segs) {
          if (d <= g.len) {
            const k = g.len ? d / g.len : 0
            return { x: g.a.x + (g.b.x - g.a.x) * k, y: g.a.y + (g.b.y - g.a.y) * k }
          }
          d -= g.len
        }
        return pts[pts.length - 1]
      }
      const dur = reduced ? 450 : 1200
      const start = performance.now()
      let prevD = 0
      sound.scratchStart()
      sound.scratchLevel(0.7)
      const step = (t: number) => {
        if (!alive) return
        const k = Math.min(1, (t - start) / dur)
        const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
        const d = eased * total
        // walk in small steps so corners stay fully covered
        for (let s = prevD; s < d; s += 6) stroke(at(s), at(Math.min(d, s + 6)), AUTO_BRUSH)
        prevD = d
        const p = at(d)
        st.brush = p
        glitter(p.x, p.y, 2)
        if (k < 1) autoRaf = requestAnimationFrame(step)
        else {
          st.auto = false
          st.brush = null
          reveal()
        }
      }
      autoRaf = requestAnimationFrame(step)
    }

    const ro = new ResizeObserver(() => resize())
    ro.observe(wrap)
    resize()
    document.fonts?.load(`600 24px "Dancing Script"`).then(
      () => {
        if (alive) {
          drawBase()
          render(performance.now())
        }
      },
      () => {},
    )

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      cancelAnimationFrame(autoRaf)
      window.clearInterval(sampler)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('lostpointercapture', onUp)
      sound.scratchStop()
    }
  }, [layerText, threshold])

  return (
    <div ref={wrapRef} className="scratch-box relative mx-auto h-[110px] w-full max-w-[300px]">
      <div
        className="absolute inset-0 grid place-items-center rounded-[14px] bg-white px-3 text-center"
        aria-hidden={!revealed}
        aria-live="polite"
      >
        <motion.p
          className="font-script text-[30px] leading-tight text-[var(--ink)]"
          initial={false}
          animate={revealed ? { scale: [1, 1.08, 1] } : { scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          {hiddenText}
        </motion.p>
      </div>
      <motion.canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-grab touch-none rounded-[14px]"
        role="img"
        aria-label="Scratch card – scratch it, or use the “Reveal it for me” button"
        initial={false}
        animate={revealed ? { opacity: 0, scale: 1.04, filter: 'blur(3px)' } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        style={{ pointerEvents: revealed ? 'none' : 'auto' }}
        data-testid="scratch-canvas"
      />
      <canvas
        ref={fxRef}
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{ left: -FX_PAD, top: -FX_PAD, width: `calc(100% + ${FX_PAD * 2}px)`, height: `calc(100% + ${FX_PAD + FX_BOTTOM}px)` }}
      />
    </div>
  )
}
