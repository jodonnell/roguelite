import { noise, type Synth, tone } from "../synth"
import type { FindVoice } from "./voice"

const tick = (synth: Synth, from: number, loud: number) => {
  tone(synth, { type: "triangle", from, to: from * 0.9, length: 0.03, loud })
  noise(synth, { from: from * 2.6, q: 3, length: 0.015, loud: loud * 0.7 })
}

export const threeLeggedMetronome: FindVoice = {
  /** Tick, tock. */
  counts(synth, { count }) {
    if (count > 0) tick(synth, count === 1 ? 1320 : 990, 0.14)
  },
  /** And a thump, on the leg that is missing. */
  acts(synth) {
    tone(synth, { from: 165, to: 58, length: 0.15, loud: 0.63 })
    noise(synth, { from: 650, q: 1, length: 0.04, loud: 0.3 })
  },
}
