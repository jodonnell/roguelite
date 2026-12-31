import { noise, type Synth, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

/** Ink that closes over something, or is thrown up by it. */
const splash = (synth: Synth, to: number, loud: number) =>
  noise(synth, {
    from: 800,
    to,
    q: 0.7,
    attack: 0.02,
    length: 0.22,
    loud,
  })

/** It floats in the ink, is pressed under, and shoots up with a pop. */
export const cork: FurnitureVoice = {
  told: {
    bobs(synth) {
      tone(synth, { from: vary(230, 0.06), to: 170, length: 0.1, loud: 0.24 })
      splash(synth, 520, 0.08)
    },
    dunks(synth) {
      tone(synth, { from: vary(260, 0.06), to: 85, length: 0.16, loud: 0.45 })
      splash(synth, 260, 0.24)
    },
    pops(synth) {
      tone(synth, { from: vary(190, 0.06), to: 640, length: 0.09, loud: 0.5 })
      splash(synth, 1500, 0.2)
    },
  },
}
