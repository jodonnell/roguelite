import { pitchOf } from "../scale"
import { noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

const PITCHES = { high: "A5", level: "D5", low: "D4" } as const
type Note = keyof typeof PITCHES

/** A bow over a string: rosin first, and then the note. */
const bow = (
  synth: Synth,
  note: Note,
  length: number,
  loud: number,
  after = 0,
) => {
  const from = pitchOf(PITCHES[note])
  const wobble = { rate: 6, depth: from * 0.008 }
  const string = { type: "sawtooth", cutoff: 2600, attack: 0.02 } as const
  tone(synth, { ...string, from, wobble, after, length, loud })
  tone(synth, { from: from / 2, after, attack: 0.02, length, loud: loud * 0.5 })
  noise(synth, { from: 2800, q: 1, after, length: 0.03, loud: loud * 0.6 })
}
const chord = (synth: Synth, last: Note) => {
  const notes = Object.keys(PITCHES) as Note[]
  const order = [...notes.filter((note) => note !== last), last]
  order.forEach((note, i) => bow(synth, note, 0.7, 0.13, i * 0.035))
  tone(synth, { from: 147, to: 73, length: 0.3, loud: 0.5 })
}

/** Three strings are left on it, and each knows one note. */
export const fiddle: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.04)
    const air = { after, attack: 0.04, length: 0.08, q: 1.4 }
    noise(synth, { from: vary(1100, 0.1), to: 1700, loud: 0.4, ...air })
  },
  hit(synth) {
    // The box of it is hollow.
    tone(synth, { from: vary(196), to: 160, length: 0.13, loud: 0.5 })
    noise(synth, { from: vary(900, 0.1), length: 0.03, loud: 0.6 })
  },
  taken(synth) {
    bow(synth, "low", 0.2, 0.1)
    bow(synth, "level", 0.2, 0.1, 0.17)
    bow(synth, "high", 0.4, 0.1, 0.34)
  },
  crafts: {
    high: (synth) => bow(synth, "high", 0.24, 0.14),
    level: (synth) => bow(synth, "level", 0.24, 0.15),
    low: (synth) => bow(synth, "low", 0.28, 0.18),
    sour(synth) {
      const scratch = { type: "sawtooth", cutoff: 1500 } as const
      const flat = { attack: 0.02, length: 0.18, loud: 0.08 }
      tone(synth, { ...scratch, from: 554, to: 520, ...flat })
      tone(synth, { ...scratch, from: 587, to: 575, ...flat })
    },
    "chord high": (synth) => chord(synth, "high"),
    "chord level": (synth) => chord(synth, "level"),
    "chord low": (synth) => chord(synth, "low"),
  },
}
