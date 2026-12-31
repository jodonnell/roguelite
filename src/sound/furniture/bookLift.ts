import { noise, vary } from "../synth"
import { boom, creak, knock } from "./matter"
import type { FurnitureVoice } from "./voice"

export const bookLift: FurnitureVoice = {
  told: {
    /** The rope takes the weight, and the wheel above it wakes up. */
    rises(synth) {
      knock(synth, { pitch: 190, loud: 0.34 })
      creak(synth, { after: 0.06, length: 0.4, from: 240, to: 520, loud: 0.5 })
      const rope = { after: 0.1, attack: 0.15, length: 0.6, loud: 0.1, q: 1.4 }
      noise(synth, { from: vary(700, 0.08), to: 1300, ...rope })
    },
    /** The weight has come down, far below, and the tray hits its stop. */
    stops(synth) {
      knock(synth, { pitch: 260, loud: 0.42 })
      boom(synth, { after: 0.03, pitch: 82, loud: 0.3 }, 0.16)
    },
  },
}
