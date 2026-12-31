import { noise, vary } from "../synth"
import type { FindVoice } from "./voice"

export const leftBehindShadow: FindVoice = {
  /** It stays behind, and says something about that. */
  comes(synth) {
    ;[0.05, 0.13, 0.19, 0.3].forEach((after, i) => {
      const whisper = { after, attack: 0.02, length: 0.04, loud: 0.09 }
      noise(synth, { from: vary(2300 + (i % 2) * 1500, 0.1), q: 3, ...whisper })
    })
  },
  /** A swish that is played backwards: it swells, and stops short. */
  acts(synth) {
    const back = { attack: 0.19, length: 0.02 }
    noise(synth, { from: 600, to: 2300, q: 1.3, loud: 0.126, ...back })
  },
}
