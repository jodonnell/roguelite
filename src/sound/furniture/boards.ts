import { noise } from "../synth"
import { knock, splinters } from "./matter"
import type { FurnitureVoice } from "./voice"

export const boards: FurnitureVoice = {
  told: {
    /** Dry planks, one right after the other. */
    breaks(synth) {
      ;[0, 0.035, 0.085].forEach((after, i) => {
        knock(synth, { after, pitch: 270 - i * 45, loud: 0.36 })
        const crack = { after, attack: 0.001, length: 0.05, loud: 0.3 }
        noise(synth, { from: 1700 - i * 300, q: 0.6, ...crack })
      })
      splinters(synth, { after: 0.12, count: 11, over: 0.65, loud: 0.1 })
    },
  },
}
