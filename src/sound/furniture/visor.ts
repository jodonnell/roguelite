import { bar, noise } from "../synth"
import { creak } from "./matter"
import type { FurnitureVoice } from "./voice"

export const visor: FurnitureVoice = {
  told: {
    /** The lid of a pan is thrown open, and minds. */
    clanks(synth) {
      creak(synth, { from: 900, to: 1500, length: 0.1, loud: 0.072 })
      ;[0.08, 0.2, 0.28].forEach((after, i) => {
        const loud = [0.22, 0.1, 0.05][i]
        bar(synth, { pitch: 415, after, length: 0.36, loud })
        bar(synth, { pitch: 622, after, length: 0.2, loud: loud * 0.5 })
        noise(synth, { from: 2000, after, length: 0.025, loud })
      })
    },
  },
}
