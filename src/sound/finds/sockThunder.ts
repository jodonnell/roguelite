import { noise, tone, vary } from "../synth"
import type { FindVoice } from "./voice"

export const sockThunder: FindVoice = {
  /** Thunder, but there is a lot of wool around it. */
  comes(synth) {
    tone(synth, { from: 130, to: 42, length: 0.3, loud: 0.544 })
    ;[0, 0.07, 0.17, 0.31].forEach((after, i) => {
      const roll = { after: vary(after, 0.2), attack: 0.01, length: 0.16 }
      const loud = 0.8 - i * 0.1
      noise(synth, { filter: "lowpass", from: 460 - i * 70, loud, ...roll })
    })
  },
}
