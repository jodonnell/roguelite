import { noise, tone } from "../synth"
import type { FindVoice } from "./voice"

export const quarrelsomeKettle: FindVoice = {
  /** Steam, and then a whistle, which starts too late. */
  comes(synth) {
    const steam = { attack: 0.05, hold: 0.1, length: 0.6, loud: 0.04 }
    noise(synth, { from: 3600, to: 2300, q: 0.7, ...steam })
    const late = { after: 0.36, attack: 0.16, length: 0.3 }
    const wobble = { rate: 9, depth: 26 }
    tone(synth, { from: 1180, to: 1650, wobble, loud: 0.037, ...late })
  },
}
