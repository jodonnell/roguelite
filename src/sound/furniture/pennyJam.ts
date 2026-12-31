import { bar, tone, vary } from "../synth"
import { boom, chain, creak } from "./matter"
import type { FurnitureVoice } from "./voice"

export const pennyJam: FurnitureVoice = {
  told: {
    /** It is stuck, but not as fast as it was. */
    rattle(synth) {
      ;[0, 0.06, 0.13].forEach((after, i) => {
        const pitch = vary(880 - i * 60, 0.03)
        bar(synth, { pitch, after, length: 0.09, loud: 0.26 - i * 0.06 })
      })
    },
    loose(synth) {
      bar(synth, { pitch: 740, length: 0.14, loud: 0.34 })
      creak(synth, { after: 0.04, from: 1300, to: 700, length: 0.3, loud: 0.2 })
      tone(synth, { from: 190, to: 95, after: 0.3, length: 0.1, loud: 0.3 })
    },
    /** All that was behind it slides down inside of china. */
    crash(synth) {
      boom(synth, { pitch: 60, loud: 0.384 }, 0.26)
      bar(synth, { pitch: 523, length: 0.5, loud: 0.208 })
      chain(synth, { after: 0.05, count: 26, over: 1, loud: 0.08 }, 1450)
      chain(synth, { after: 0.1, count: 9, over: 0.8, loud: 0.072 }, 820)
    },
  },
}
