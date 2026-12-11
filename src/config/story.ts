/**
 * ─────────────────────────────────────────────────────────────
 *  EVERYTHING you might want to personalise lives in this file.
 *
 *  • `to`   – their nickname (shown as "Hey {to}")
 *  • `from` – your name (signs the letter)
 *
 *  Any string may contain {to} or {from}; they are replaced at runtime.
 *  The URL can override both names: ?to=Ayesha&from=Ali
 * ─────────────────────────────────────────────────────────────
 */
export const story = {
  to: 'Cutiepie',
  from: 'Me',

  /** Play sounds (after the first tap) unless the visitor muted them before. */
  soundOnByDefault: true,
  /** Background music while sound is on. */
  music: true,
  /**
   * Audio file in /public to loop as the background music (path relative to the site).
   * Set to null to use the built-in synthesized music-box lullaby instead.
   */
  musicSrc: 'audio/love-story.mp3' as string | null,
  /** Background music volume, 0–1. */
  musicVolume: 0.35,

  colors: {
    paper: '#FBF3EA',
    card: '#FDF1E6',
    ink: '#5B4A4A',
    pink: '#EFA7C4',
    pinkDeep: '#D987AE',
    peach: '#F6C6AE',
    lavender: '#CDB8EE',
    lavenderDeep: '#B39BE3',
    roseTape: '#F5C2D2',
  },

  meta: {
    title: 'A little something for {to} ♥',
  },

  scratch: {
    title: 'I made you something…',
    subtitle: 'Scratch the card with your finger ♥',
    layerText: 'Scratch here ♥',
    hidden: "I'm Sorry, my love ♥",
    revealLink: 'Reveal it for me',
    continue: 'Continue ♥',
    /** Fraction of the layer that must be scratched away before it auto-reveals. */
    threshold: 0.55,
  },

  hey: {
    title: 'Hey {to}',
    text: "Can we talk for a moment? There's something important I want to tell you.",
    button: 'Continue ♥',
  },

  hurt: {
    text: "I know I hurt you… and I've been feeling bad about it.",
    button: 'Next',
  },

  littleThings: {
    title: 'Little things I want to tell you…',
    subtitle: 'Tap each one',
    notes: [
      "I'm sorry for the words that hurt you.",
      'You are the best part of my days.',
      'Can you forgive me? Please… you mean so much to me.',
    ],
    next: 'Next ♥',
  },

  forgive: {
    title: 'From my heart…',
    /** Index = number of times "Not yet" was pressed (the last one repeats). */
    messages: [
      'Can you forgive me?',
      "Please? I'm really sorry 🥺",
      "I'll listen more, I promise",
      "I can't stop thinking about you ♥",
      "Okay… I'll wait right here.",
    ],
    notYetLabels: ['Not yet', 'Hmm… still thinking', 'Maybe…', 'Hmm..', '…'],
    forgiveLabel: 'Forgive ♥',
  },

  letter: {
    title: 'Thank you for forgiving me ♥',
    body:
      'Hey {to},\n' +
      "I'm truly sorry. I know I hurt you, and I've felt bad about it ever since.\n" +
      'You mean the world to me. Thank you for forgiving me.\n' +
      'I promise to love you better.\n' +
      '— {from}',
    skipHint: 'Tap the letter to read it all at once',
    replay: 'Replay ↺',
  },
}

export type Story = typeof story

const MAX_NAME = 40

function cleanName(value: string | null): string | null {
  if (!value) return null
  const v = [...value]
    .filter((ch) => ch.charCodeAt(0) >= 32 && ch !== '<' && ch !== '>')
    .join('')
    .trim()
    .slice(0, MAX_NAME)
  return v.length ? v : null
}

/** Recursively replaces {to} / {from} in every string of an object. */
function fillDeep<T>(value: T, names: { to: string; from: string }): T {
  if (typeof value === 'string') {
    return value.replaceAll('{to}', names.to).replaceAll('{from}', names.from) as T
  }
  if (Array.isArray(value)) return value.map((v) => fillDeep(v, names)) as T
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = fillDeep(v, names)
    return out as T
  }
  return value
}

/** Builds the final story: config defaults + URL overrides (?to=…&from=…). */
export function resolveStory(search = '', base: Story = story): Story {
  const params = new URLSearchParams(search)
  const to = cleanName(params.get('to')) ?? base.to
  const from = cleanName(params.get('from')) ?? base.from
  return fillDeep({ ...base, to, from }, { to, from })
}
