/**
 * Every sound in the site is synthesised here with the Web Audio API – no audio files.
 * The AudioContext is only created after the first user gesture (autoplay rules).
 */
type Listener = () => void

const STORAGE_KEY = 'sorry:sound'
const listeners = new Set<Listener>()

let ctx: AudioContext | null = null
let master: GainNode | null = null
let enabled = true
let musicWanted = true
/** Optional audio file for the background music; when null the synth music box plays. */
let musicSrc: string | null = null
let musicVolume = 0.35
let musicEl: HTMLAudioElement | null = null
let fadeRaf = 0
let noiseBuffer: AudioBuffer | null = null
let scratchSrc: AudioBufferSourceNode | null = null
let scratchGain: GainNode | null = null
let musicTimer = 0
let musicNextTime = 0
let musicStep = 0

function readStored(): boolean | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === null ? null : v === 'on'
  } catch {
    return null
  }
}

function writeStored(on: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    /* private mode etc. */
  }
}

const emit = () => listeners.forEach((l) => l())

export function subscribeSound(l: Listener) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const isSoundEnabled = () => enabled

export function setSoundEnabled(on: boolean) {
  enabled = on
  writeStored(on)
  if (ctx && master) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05)
    if (on) {
      void ctx.resume()
      startMusic()
    } else stopMusic()
  }
  emit()
}

function ensureContext(): AudioContext | null {
  if (ctx) return ctx
  const AC: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  try {
    ctx = new AC()
  } catch {
    return null
  }
  master = ctx.createGain()
  master.gain.value = enabled ? 1 : 0
  master.connect(ctx.destination)
  return ctx
}

/** Call once at startup: wires the first-gesture unlock + tab-visibility handling. */
export interface MusicOptions {
  /** Play background music at all. */
  enabled: boolean
  /** URL of an audio file to loop; omit for the synthesized music box. */
  src?: string | null
  /** 0–1 */
  volume?: number
}

export function initAudio(defaultOn: boolean, music: MusicOptions) {
  enabled = readStored() ?? defaultOn
  musicWanted = music.enabled
  musicSrc = music.src ?? null
  musicVolume = music.volume ?? 0.35
  emit()

  const unlock = () => {
    const c = ensureContext()
    if (!c) return
    void c.resume()
    if (enabled) startMusic()
    remove()
  }
  const remove = () => {
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)

  const onVis = () => {
    if (!ctx) return
    if (document.hidden) {
      void ctx.suspend()
      musicEl?.pause()
    } else if (enabled) {
      void ctx.resume()
      if (musicEl && musicTimer === -1) void musicEl.play().catch(() => {})
    }
  }
  document.addEventListener('visibilitychange', onVis)

  return () => {
    remove()
    document.removeEventListener('visibilitychange', onVis)
    stopMusic()
  }
}

function ready(): AudioContext | null {
  if (!enabled || !ctx || !master || ctx.state === 'closed') return null
  return ctx
}

/** One soft, bell-like note. */
function tone(freq: number, at: number, dur: number, vol: number, type: OscillatorType = 'sine') {
  const c = ready()
  if (!c || !master) return
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, at)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(vol, at + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  osc.connect(g).connect(master)
  osc.start(at)
  osc.stop(at + dur + 0.05)
}

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

export const sound = {
  pop() {
    const c = ready()
    if (!c || !master) return
    const t = c.currentTime
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(520, t)
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.07)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
    osc.connect(g).connect(master)
    osc.start(t)
    osc.stop(t + 0.16)
  },

  chime() {
    const c = ready()
    if (!c) return
    const t = c.currentTime
    ;[84, 88, 91, 96, 100].forEach((n, i) => {
      tone(midi(n), t + i * 0.07, 1.2, 0.09)
      tone(midi(n) * 2.01, t + i * 0.07, 0.5, 0.02)
    })
  },

  /** Happy rising arpeggio for "Forgive". */
  arpeggio() {
    const c = ready()
    if (!c) return
    const t = c.currentTime
    ;[72, 76, 79, 84, 88, 91, 96].forEach((n, i) => {
      tone(midi(n), t + i * 0.08, 0.9, 0.1, 'triangle')
      tone(midi(n + 12), t + i * 0.08, 0.4, 0.025)
    })
  },

  scratchStart() {
    const c = ready()
    if (!c || !master || scratchSrc) return
    if (!noiseBuffer) {
      noiseBuffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
      const d = noiseBuffer.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    scratchSrc = c.createBufferSource()
    scratchSrc.buffer = noiseBuffer
    scratchSrc.loop = true
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 2600
    bp.Q.value = 0.9
    scratchGain = c.createGain()
    scratchGain.gain.value = 0
    scratchSrc.connect(bp).connect(scratchGain).connect(master)
    scratchSrc.start()
  },

  /** 0–1, follows how fast the finger is moving. */
  scratchLevel(level: number) {
    if (!ctx || !scratchGain) return
    scratchGain.gain.setTargetAtTime(Math.min(1, level) * 0.06, ctx.currentTime, 0.03)
  },

  scratchStop() {
    if (!ctx || !scratchSrc || !scratchGain) return
    const src = scratchSrc
    scratchGain.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
    src.stop(ctx.currentTime + 0.2)
    scratchSrc = null
    scratchGain = null
  },
}

/* ── Music-box lullaby (original composition) ───────────────────────────── */
// 3/4 time, one entry per beat: [melody midi | 0 rest, bass midi | 0]
const BEAT = 60 / 84
const TUNE: [number, number][] = [
  [76, 48], [79, 0], [76, 0], // C
  [72, 45], [76, 0], [69, 0], // Am
  [77, 41], [81, 0], [77, 0], // F
  [74, 43], [79, 0], [71, 0], // G
  [72, 48], [76, 0], [79, 0], // C
  [81, 45], [0, 0], [79, 0], // Am
  [77, 41], [76, 0], [74, 0], // F
  [72, 43], [71, 0], [0, 0], // G
  [76, 48], [74, 0], [72, 0], // C
  [72, 41], [69, 0], [72, 0], // F
  [74, 43], [77, 0], [76, 0], // G
  [72, 48], [0, 0], [0, 0], // C
]

function musicNote(freq: number, at: number, vol: number) {
  // music-box: pure tone + bright inharmonic tine, quick attack, long decay
  tone(freq, at, 1.6, vol)
  tone(freq * 3.98, at, 0.25, vol * 0.18)
}

function scheduleMusic() {
  const c = ready()
  if (!c) return
  while (musicNextTime < c.currentTime + 0.3) {
    const [mel, bass] = TUNE[musicStep % TUNE.length]
    if (mel) musicNote(midi(mel), musicNextTime, 0.035)
    if (bass) tone(midi(bass + 12), musicNextTime, 2.2, 0.022)
    musicNextTime += BEAT
    musicStep++
  }
}

/** Smoothly ramps the <audio> element's volume (no Web Audio routing needed). */
function fadeMusic(target: number, ms: number, done?: () => void) {
  const el = musicEl
  if (!el) return
  cancelAnimationFrame(fadeRaf)
  const from = el.volume
  const start = performance.now()
  const step = (t: number) => {
    const k = Math.min(1, (t - start) / ms)
    el.volume = Math.max(0, Math.min(1, from + (target - from) * k))
    if (k < 1) fadeRaf = requestAnimationFrame(step)
    else done?.()
  }
  fadeRaf = requestAnimationFrame(step)
}

function startMusic() {
  if (!musicWanted || musicTimer || !ctx) return
  if (musicSrc) {
    cancelAnimationFrame(fadeRaf) // a pending fade-out must not pause the restarted track
    if (!musicEl) {
      musicEl = new Audio(musicSrc)
      musicEl.loop = true
      musicEl.preload = 'auto'
      musicEl.volume = 0
    }
    musicTimer = -1 // marks "file music playing"
    musicEl.play().then(
      () => fadeMusic(musicVolume, 1800),
      () => {
        musicTimer = 0 // blocked or failed to load – stay quiet, retry on next toggle
      },
    )
    return
  }
  musicNextTime = ctx.currentTime + 0.4
  musicTimer = window.setInterval(scheduleMusic, 100)
}

function stopMusic() {
  if (musicTimer === -1) {
    const el = musicEl
    fadeMusic(0, 500, () => el?.pause())
  } else if (musicTimer) window.clearInterval(musicTimer)
  musicTimer = 0
}
