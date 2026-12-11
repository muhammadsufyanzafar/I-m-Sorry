import { describe, expect, it } from 'vitest'
import { resolveStory, story } from '../config/story'
import { clampToViewport, forgiveScale, notYetScale, pick } from '../lib/forgive'
import { clearedFraction, zigZagPath } from '../lib/scratch'
import { pauseAfter } from '../lib/typing'
import { SCREENS, flowReducer, initialFlow, type FlowState } from '../state'

describe('flow state machine', () => {
  it('walks through every screen in order and stops at the letter', () => {
    let s: FlowState = initialFlow
    const seen = [s.screen]
    for (let i = 0; i < SCREENS.length + 2; i++) {
      s = flowReducer(s, { type: 'next' })
      if (seen[seen.length - 1] !== s.screen) seen.push(s.screen)
    }
    expect(seen).toEqual(['scratch', 'hey', 'hurt', 'littleThings', 'forgive', 'letter'])
    expect(s.screen).toBe('letter')
  })

  it('replay goes back to the start, bumps the round and flags the rewind', () => {
    const atEnd: FlowState = { screen: 'letter', round: 0, replaying: false }
    const s = flowReducer(atEnd, { type: 'replay' })
    expect(s).toEqual({ screen: 'scratch', round: 1, replaying: true })
    expect(flowReducer(s, { type: 'next' }).replaying).toBe(false)
  })

  it('goto jumps straight to a screen', () => {
    expect(flowReducer(initialFlow, { type: 'goto', screen: 'forgive' }).screen).toBe('forgive')
  })
})

describe('"Not yet" button scaling', () => {
  it('grows Forgive 1 → 1.35 → 1.7 → 2.1 → 2.5 and keeps growing (capped)', () => {
    expect([0, 1, 2, 3, 4].map(forgiveScale)).toEqual([1, 1.35, 1.7, 2.1, 2.5])
    expect(forgiveScale(5)).toBeCloseTo(2.8)
    expect(forgiveScale(50)).toBe(3.2)
  })

  it('shrinks Not yet 1 → 0.85 → 0.7 → 0.55 → 0.45 and never below 0.45', () => {
    expect([0, 1, 2, 3, 4].map(notYetScale)).toEqual([1, 0.85, 0.7, 0.55, 0.45])
    expect(notYetScale(20)).toBe(0.45)
  })

  it('never lets Forgive grow wider than the viewport', () => {
    expect(clampToViewport(2.5, 120, 1440)).toBe(2.5)
    expect(clampToViewport(3.2, 120, 360)).toBeCloseTo((360 - 24) / 120)
    expect(clampToViewport(2, 0, 360)).toBe(2)
  })

  it('picks messages by press count, repeating the last one', () => {
    const msgs = story.forgive.messages
    expect(pick(msgs, 0)).toBe('Can you forgive me?')
    expect(pick(msgs, 4)).toBe("Okay… I'll wait right here.")
    expect(pick(msgs, 99)).toBe("Okay… I'll wait right here.")
  })
})

describe('story personalisation', () => {
  it('uses the config defaults with no params', () => {
    const s = resolveStory('')
    expect(s.hey.title).toBe('Hey Cutiepie')
    expect(s.letter.body.startsWith('Hey Cutiepie,')).toBe(true)
    expect(s.letter.body.endsWith('— Me')).toBe(true)
  })

  it('?to= and ?from= override the names everywhere', () => {
    const s = resolveStory('?to=Ayesha&from=Ali')
    expect(s.to).toBe('Ayesha')
    expect(s.from).toBe('Ali')
    expect(s.hey.title).toBe('Hey Ayesha')
    expect(s.meta.title).toContain('Ayesha')
    expect(s.letter.body).toContain('Hey Ayesha,')
    expect(s.letter.body).toContain('— Ali')
    expect(JSON.stringify(s)).not.toMatch(/\{to\}|\{from\}/)
  })

  it('handles encoded names, strips markup and ignores blanks', () => {
    expect(resolveStory('?to=Mon%20Amour').hey.title).toBe('Hey Mon Amour')
    expect(resolveStory('?to=<b>Sam</b>').to).toBe('bSam/b')
    expect(resolveStory('?to=%20%20').to).toBe('Cutiepie')
    expect(resolveStory('?to=' + 'x'.repeat(100)).to).toHaveLength(40)
  })
})

describe('scratch coverage', () => {
  const rgba = (alphas: number[]) => {
    const d = new Uint8ClampedArray(alphas.length * 4)
    alphas.forEach((a, i) => (d[i * 4 + 3] = a))
    return d
  }

  it('is 0 for an untouched mask and 1 for a fully scratched one', () => {
    expect(clearedFraction(rgba([0, 0, 0, 0]))).toBe(0)
    expect(clearedFraction(rgba([255, 255, 255, 255]))).toBe(1)
    expect(clearedFraction(new Uint8ClampedArray(0))).toBe(0)
  })

  it('counts pixels at or above the alpha threshold', () => {
    expect(clearedFraction(rgba([255, 0, 128, 127]))).toBe(0.5)
    expect(clearedFraction(rgba([255, 255, 255, 0, 0, 0, 0, 0, 0, 0]))).toBeCloseTo(0.3)
  })

  it('crosses the 55% reveal threshold correctly', () => {
    const mask = rgba(Array.from({ length: 100 }, (_, i) => (i < 55 ? 255 : 0)))
    expect(clearedFraction(mask)).toBeGreaterThanOrEqual(story.scratch.threshold)
    const less = rgba(Array.from({ length: 100 }, (_, i) => (i < 54 ? 255 : 0)))
    expect(clearedFraction(less)).toBeLessThan(story.scratch.threshold)
  })

  it('zig-zag sweep spans the card from edge to edge, top to bottom', () => {
    const pts = zigZagPath(300, 110, 48)
    expect(pts[0].y).toBe(0)
    expect(pts[pts.length - 1].y).toBe(110)
    expect(Math.min(...pts.map((p) => p.x))).toBeLessThan(0)
    expect(Math.max(...pts.map((p) => p.x))).toBeGreaterThan(300)
  })
})

describe('typewriter pauses', () => {
  it('pauses longer on punctuation and line breaks', () => {
    expect(pauseAfter('a')).toBe(0)
    expect(pauseAfter(',')).toBeGreaterThan(0)
    expect(pauseAfter('.')).toBeGreaterThan(pauseAfter(','))
    expect(pauseAfter('\n')).toBeGreaterThan(pauseAfter('.'))
  })
})
