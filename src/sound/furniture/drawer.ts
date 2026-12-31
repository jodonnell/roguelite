import { noise, vary } from "../synth"
import { boom, creak, knock } from "./matter"
import type { FurnitureVoice } from "./voice"

export const drawer: FurnitureVoice = {
  told: {
    /** Wood on wood, until it has come as far as it can. */
    slides(synth) {
      const rub = { attack: 0.06, hold: 0.06, length: 0.1, q: 1.6 }
      noise(synth, { from: vary(520, 0.08), to: 880, loud: 0.28, ...rub })
      creak(synth, { length: 0.17, from: 340, to: 520, loud: 0.2 })
      knock(synth, { after: 0.21, pitch: 210, loud: 0.32 })
    },
    shuts(synth) {
      noise(synth, {
        from: 900,
        to: 480,
        attack: 0.05,
        length: 0.06,
        loud: 0.2,
      })
      knock(synth, { after: 0.07, pitch: 300, loud: 0.42 })
      boom(synth, { after: 0.07, pitch: 88, loud: 0.26 }, 0.12)
    },
    /** It doesn't want to. What is in it knows better, and jingles. */
    sticks(synth, { nth }) {
      boom(synth, { pitch: 120, loud: 0.42 }, 0.1)
      creak(synth, {
        after: 0.03,
        length: 0.12,
        from: 420,
        to: 300,
        loud: 0.46,
      })
      const coins = { after: 0.07, length: 0.09, loud: 0.05 + nth * 0.015 }
      noise(synth, { from: vary(4100, 0.05), q: 7, ...coins })
    },
  },
}
