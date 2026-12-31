import { bar, noise } from "../synth"
import type { FindVoice } from "./voice"

export const greedyWishbone: FindVoice = {
  /** A dry snap. */
  gained(synth) {
    noise(synth, { from: 1900, q: 0.7, length: 0.03, loud: 0.5 })
    bar(synth, { pitch: 930, length: 0.09, loud: 0.3 })
    bar(synth, { pitch: 1180, after: 0.02, length: 0.06, loud: 0.17 })
  },
}
