import { noise, tone, vary } from "../synth"
import { creak } from "./matter"
import type { FurnitureVoice } from "./voice"

export const bellows: FurnitureVoice = {
  told: {
    /** A deep breath out, with soot in it. */
    blows(synth) {
      creak(synth, { length: 0.1, from: 260, to: 170, loud: 0.36 })
      const out = { attack: 0.1, hold: 0.55, length: 0.85 }
      noise(synth, { from: 300, to: 190, q: 0.7, loud: 0.3, ...out })
      noise(synth, { from: 1250, to: 520, q: 0.6, loud: 0.05, ...out })
      // The flue hums along, as a bottle does.
      const flue = { rate: 5, depth: 2 }
      tone(synth, { from: 98, to: 92, wobble: flue, loud: 0.2, ...out })
      for (let i = 0; i < 9; i += 1) {
        const soot = { after: vary(0.15 + i * 0.14, 0.3), length: 0.018 }
        noise(synth, { from: vary(2300, 0.4), q: 3, loud: 0.07, ...soot })
      }
    },
  },
}
