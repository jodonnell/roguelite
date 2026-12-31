import { noise, tone } from "../synth"
import { boom } from "./matter"
import type { FurnitureVoice } from "./voice"

export const diary: FurnitureVoice = {
  told: {
    /** One great, slow page goes over. */
    turns(synth) {
      const lift = { attack: 0.3, hold: 0.08, length: 0.36 }
      noise(synth, { from: 420, to: 1500, q: 0.7, loud: 0.17, ...lift })
      tone(synth, { from: 70, to: 105, loud: 0.2, ...lift })
      // It is stiff, and crackles as it bends.
      ;[0.06, 0.15, 0.21, 0.4, 0.52].forEach((after, i) => {
        const crackle = { after, attack: 0.001, length: 0.03, loud: 0.08 }
        noise(synth, { from: 2100 + (i % 3) * 420, q: 1.6, ...crackle })
      })
    },
    /** It lies down flat, with all the air that was under it. */
    lies(synth) {
      boom(synth, { pitch: 74, loud: 0.42 }, 0.18)
      const slap = { attack: 0.002, length: 0.08, loud: 0.36, q: 0.5 }
      noise(synth, { from: 1300, to: 700, ...slap })
      const air = { after: 0.05, attack: 0.05, length: 0.3, loud: 0.11 }
      noise(synth, { from: 1000, to: 380, q: 0.6, ...air })
    },
  },
}
