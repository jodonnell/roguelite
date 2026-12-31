import { glow } from "../glass"
import { pitchOf } from "../scale"
import { later, noise } from "../synth"
import type { FurnitureVoice } from "./voice"

export const nightLamp: FurnitureVoice = {
  told: {
    /** A wick catches, and there is a warm light. */
    lights(synth) {
      const strikes = { attack: 0.015, length: 0.05, loud: 0.26 }
      noise(synth, { from: 2600, to: 1900, q: 1.3, ...strikes })
      const flame = { after: 0.08, attack: 0.07, length: 0.22, loud: 0.26 }
      noise(synth, { from: 380, to: 850, q: 0.8, ...flame })
      ;["A4", "D5"].forEach((note, i) =>
        glow(later(synth, 0.13 + i * 0.08), pitchOf(note), 0.13, 0.7),
      )
    },
  },
}
