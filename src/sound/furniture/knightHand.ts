import { bar, noise, tone } from "../synth"
import { creak } from "./matter"
import type { FurnitureVoice } from "./voice"

export const knightHand: FurnitureVoice = {
  told: {
    /** An iron elbow, and nobody has oiled it since he was brave. */
    creaks(synth) {
      const slow = { length: 1.65, loud: 0.247, slips: [13, 21] } as const
      creak(synth, { from: 620, to: 900, ...slow })
      creak(synth, { from: 1130, to: 1480, after: 0.1, ...slow, loud: 0.095 })
      noise(synth, { from: 260, attack: 0.5, length: 1.1, loud: 0.114 })
    },
    stops(synth) {
      bar(synth, { pitch: 233, length: 0.24, loud: 0.34 })
      tone(synth, { from: 130, to: 62, length: 0.14, loud: 0.36 })
    },
  },
}
