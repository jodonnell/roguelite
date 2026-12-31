import { noise, tone } from "../synth"
import type { FindVoice } from "./voice"

export const eggshellCrown: FindVoice = {
  /** It cracks as it is put on. One hears that it won't bear much. */
  gained(synth) {
    ;[0, 0.05, 0.075, 0.19, 0.22].forEach((after, i) => {
      const crack = { after, attack: 0.001, length: 0.018, loud: 0.26 }
      noise(synth, { from: 2300 + (i % 3) * 700, q: 1.6, ...crack })
      tone(synth, { from: 1450 - i * 130, ...crack, loud: 0.13 })
    })
  },
}
