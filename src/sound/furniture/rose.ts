import { glow, tinkle } from "../glass"
import { pitchOf } from "../scale"
import { later, noise } from "../synth"
import type { FurnitureVoice } from "./voice"

/** From the outermost petal to the innermost. */
const PETALS = ["D4", "A4", "C5", "F5", "A5", "E6"]

export const rose: FurnitureVoice = {
  told: {
    /** Petal by petal, until it is a chord. */
    opens(synth) {
      PETALS.forEach((note, i) =>
        glow(later(synth, i * 0.17), pitchOf(note), 0.1, 1.7 - i * 0.1),
      )
      const petals = { attack: 0.5, hold: 0.3, length: 0.7, loud: 0.04 }
      noise(synth, { from: 900, to: 2400, q: 0.7, ...petals })
      tinkle(later(synth, 1.25), 5, 0.05)
    },
  },
}
