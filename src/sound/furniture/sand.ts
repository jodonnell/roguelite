import { pitchOf } from "../scale"
import { bar, noise, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

/** So many bits of hissing there are until it has run down. */
const BITS = 21

export const sand: FurnitureVoice = {
  told: {
    pops(synth) {
      tone(synth, { from: 300, to: 980, length: 0.06, loud: 0.42 })
      noise(synth, { from: 1500, after: 0.03, length: 0.05, loud: 0.26 })
    },
    /** A kitchen timer, somewhat proud of itself. */
    done(synth) {
      for (let i = 0; i < 9; i += 1) {
        const pitch = pitchOf(i % 2 ? "A5" : "D6")
        const loud = i < 7 ? 0.13 : 0.08
        bar(synth, { pitch, after: i * 0.062, length: 0.16, loud })
      }
    },
  },
  /** It hisses, and gets thinner as there is less and less of it. */
  goes(synth, { bit }) {
    const left = Math.max(0, 1 - bit / BITS)
    const grain = { attack: 0.16, hold: 0.12, length: 0.3 }
    const loud = 0.016 + 0.024 * left
    const from = vary(5200 - 2500 * left, 0.05)
    noise(synth, { from, q: 0.6 + (1 - left) * 1.6, loud, ...grain })
  },
}
