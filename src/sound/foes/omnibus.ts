import { beats, flick } from "../materials"
import { noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A heap of fat books: its cover opens on one long hinge, and claps shut. */
export const omnibus: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.5)
    // It draws in air as well.
    const hinge = { attack: 0.36, length: 0.24, q: 12 }
    noise(synth, { from: 260, to: 700, loud: 0.5, ...hinge })
    // All of its pages run past a thumb, from the thick end to the thin one.
    beats(12, 0.58, 0.75).forEach((after, i) => {
      flick(synth, { pitch: 900 + i * 110, after, loud: 0.42 })
    })
    const wobble = { rate: 24, depth: 26 }
    const throat = { attack: 0.4, length: 0.2, loud: 0.15, cutoff: 800 }
    tone(synth, { type: "sawtooth", from: 88, to: 190, wobble, ...throat })
  },
  strike(synth) {
    noise(synth, { from: 500, to: 1900, length: 0.09, loud: 0.34, q: 1 })
    const clap = { after: 0.06, length: 0.09 }
    noise(synth, { from: 1100, loud: 0.6, q: 0.7, ...clap })
    tone(synth, { from: 260, to: 70, loud: 0.46, ...clap })
  },
  hit(synth) {
    noise(synth, { from: vary(1000, 0.12), length: 0.13, loud: 0.3, q: 0.6 })
  },
  fell(synth) {
    // The spine cracks, and its parts flutter out one after the other.
    const crack = { type: "square", length: 0.05, loud: 0.2 } as const
    tone(synth, { from: 520, to: 160, cutoff: 1800, ...crack })
    for (let i = 0; i < 9; i += 1) {
      const from = vary(1900 - i * 90, 0.15)
      const page = { after: 0.07 + i * 0.05, length: 0.05, q: 1.4 }
      noise(synth, { from, loud: 0.17 - i * 0.011, ...page })
    }
  },
}
