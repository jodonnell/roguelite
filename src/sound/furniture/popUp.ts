import { noise, tone } from "../synth"
import { creak } from "./matter"
import type { FurnitureVoice } from "./voice"

export const popUp: FurnitureVoice = {
  told: {
    /** A page as stiff as a door is turned. */
    folds(synth) {
      const turns = { attack: 0.26, length: 0.16 }
      noise(synth, { from: 480, to: 1700, q: 0.8, loud: 0.204, ...turns })
      creak(synth, { from: 700, to: 460, length: 0.36, loud: 0.072 })
    },
    /** A clap of cardboard, and small bits of it get up behind. */
    standsUp(synth) {
      noise(synth, { from: 1050, q: 0.7, length: 0.06, loud: 0.56 })
      tone(synth, { from: 210, to: 92, length: 0.13, loud: 0.44 })
      ;[0.07, 0.12, 0.19].forEach((after, i) => {
        const flap = {
          after,
          attack: 0.001,
          length: 0.03,
          loud: 0.2 - i * 0.05,
        }
        noise(synth, { from: 1500 + i * 420, q: 1.3, ...flap })
      })
    },
  },
}
