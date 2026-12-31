import { glow } from "../glass"
import { rising } from "../scale"
import { later, noise } from "../synth"
import { creak } from "./matter"
import type { FurnitureVoice } from "./voice"

export const bud: FurnitureVoice = {
  told: {
    /** Green wood that bends and grows. Each is a note higher than the last. */
    unfolds(synth, { nth }) {
      const high = 1.13 ** nth
      const green = { from: 340 * high, to: 640 * high, loud: 0.3 }
      creak(synth, { length: 0.6, slips: [14, 60], ...green })
      const leaves = { attack: 0.2, length: 0.45, loud: 0.1, q: 0.8 }
      noise(synth, { from: 1700, to: 3000, ...leaves })
      glow(later(synth, 0.3), rising(nth), 0.16, 0.7)
    },
  },
}
