import { bell, noise, type Synth, tone } from "../synth"
import type { FurnitureVoice } from "./voice"

/** The lower of the two. The other one is a sour half tone above it. */
const LOW = 220
const HALF_TONE = 2 ** (1 / 12)

const ring = (synth: Synth, pitch: number) => {
  bell(synth, { pitch, length: 1.9, loud: 0.3, bent: 0.006 })
  noise(synth, { from: pitch * 8, q: 0.8, length: 0.03, loud: 0.16 })
  // The one beside it can't keep out of it.
  const other = pitch === LOW ? LOW * HALF_TONE : LOW
  bell(synth, { pitch: other, after: 0.09, length: 1.1, loud: 0.1 })
}

export const twinBells: FurnitureVoice = {
  told: {
    ringsLow: (synth) => ring(synth, LOW),
    ringsHigh: (synth) => ring(synth, LOW * HALF_TONE),
    /** The rope is at its end: a hand is laid on both. */
    stops(synth) {
      for (const from of [LOW, LOW * HALF_TONE]) {
        const dull = { attack: 0.002, length: 0.09, loud: 0.16, cutoff: 900 }
        tone(synth, { type: "triangle", from, ...dull })
      }
      noise(synth, { filter: "lowpass", from: 520, length: 0.08, loud: 0.24 })
    },
  },
}
