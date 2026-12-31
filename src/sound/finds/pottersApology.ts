import { bar, tone } from "../synth"
import type { FindVoice } from "./voice"

export const pottersApology: FindVoice = {
  /** A jar is set down with care, and turned a little, so that it stands well. */
  acts(synth) {
    tone(synth, { from: 260, to: 190, after: 0.2, length: 0.07, loud: 0.2 })
    bar(synth, { pitch: 640, after: 0.2, length: 0.16, loud: 0.15 })
    bar(synth, { pitch: 655, after: 0.31, length: 0.1, loud: 0.07 })
  },
}
