import { bar, noise, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

export const inkNib: FurnitureVoice = {
  told: {
    /** A pen on glass. */
    taps(synth) {
      bar(synth, { pitch: vary(1320, 0.03), length: 0.08, loud: 0.26 })
      noise(synth, { from: 3000, q: 2, length: 0.02, loud: 0.26 })
      const scratch = { after: 0.05, attack: 0.02, length: 0.05, loud: 0.1 }
      noise(synth, { from: 2500, to: 3100, q: 4, ...scratch })
    },
    /** A fat drop lets go. */
    drips(synth) {
      const from = vary(290, 0.05)
      const drop = { attack: 0.006, length: 0.1, loud: 0.32 }
      tone(synth, { from, to: from * 2.5, ...drop })
    },
    splashes(synth) {
      tone(synth, { from: 240, to: 82, length: 0.14, loud: 0.42 })
      noise(synth, { from: 1100, to: 380, q: 0.9, length: 0.2, loud: 0.36 })
      // And some of it is on the wall.
      ;[0.1, 0.16, 0.25].forEach((after, i) => {
        const from = 520 + i * 130
        const drop = { after, length: 0.035, loud: 0.12 - i * 0.03 }
        tone(synth, { from, to: from * 1.6, ...drop })
      })
    },
  },
}
