import { glow } from "../glass"
import { pitchOf } from "../scale"
import { noise } from "../synth"
import type { FindVoice } from "./voice"

export const lastCandleEnd: FindVoice = {
  /** A cold flutter, as it goes on. */
  comes(synth) {
    for (let i = 0; i < 7; i += 1) {
      const lick = { after: i * 0.065, attack: 0.02, length: 0.04 }
      const loud = 0.05 + (i % 2) * 0.05
      noise(synth, { from: 1500 + i * 130, q: 1.5, loud, ...lick })
    }
    glow(synth, pitchOf("E6"), 0.07, 0.8)
  },
}
