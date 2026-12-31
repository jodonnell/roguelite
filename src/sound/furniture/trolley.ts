import { bar, noise, tone, vary } from "../synth"
import { boom, knock } from "./matter"
import type { FurnitureVoice } from "./voice"

export const trolley: FurnitureVoice = {
  told: {
    rolls(synth) {
      knock(synth, { pitch: 290, loud: 0.34 })
      bar(synth, { pitch: 392, length: 0.12, loud: 0.17 })
    },
    /** Buffers, and a shelf of books that wasn't ready for it. */
    bumps(synth) {
      boom(synth, { pitch: 72, loud: 0.42 }, 0.16)
      bar(synth, { pitch: 277, length: 0.24, loud: 0.26 })
      for (const after of [0.05, 0.1, 0.17]) {
        knock(synth, { after, pitch: vary(210, 0.15), loud: 0.13 })
      }
    },
  },
  /** Four wheels on rails, and one of them squeaks. */
  goes(synth, { bit }) {
    const wheel = { attack: 0.02, length: 0.08, loud: 0.17 }
    noise(synth, { from: vary(420, 0.1), q: 1.6, ...wheel })
    if (bit % 2 === 0) knock(synth, { pitch: 340, loud: 0.09 })
    if (bit % 4 !== 1) return
    const squeak = { attack: 0.02, length: 0.07, loud: 0.055 }
    tone(synth, { from: vary(1650, 0.02), to: 1950, ...squeak })
  },
}
