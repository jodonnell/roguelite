import { noise, tone, vary } from "../synth"
import type { FindVoice } from "./voice"

export const purseWithTeeth: FindVoice = {
  /** Its clasp snaps shut, and a coin goes down. */
  acts(synth) {
    noise(synth, { from: 2900, q: 1.4, length: 0.018, loud: 0.13 })
    const clasp = { from: vary(1350, 0.04), to: 900, length: 0.03 }
    tone(synth, { type: "square", cutoff: 3000, loud: 0.058, ...clasp })
    const gulp = { after: 0.07, attack: 0.01, length: 0.07, loud: 0.111 }
    tone(synth, { from: 420, to: 170, ...gulp })
  },
}
