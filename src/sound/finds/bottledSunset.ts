import { glow } from "../glass"
import { pitchOf } from "../scale"
import { later, noise, tone } from "../synth"
import type { FindVoice } from "./voice"

/** From the horizon up. */
const WARM = ["D4", "F4", "A4", "C5", "E5"]

export const bottledSunset: FindVoice = {
  /** A cork, and then a warm chord that opens. */
  acts(synth) {
    tone(synth, { from: 330, to: 1050, length: 0.05, loud: 0.34 })
    noise(synth, { from: 1700, after: 0.02, length: 0.04, loud: 0.2 })
    WARM.forEach((note, i) => {
      const from = pitchOf(note)
      const light = { after: 0.07 + i * 0.055, attack: 0.16, hold: 0.1 }
      const ray = { type: "triangle", length: 0.7, loud: 0.1 } as const
      tone(synth, { from, cutoff: 1800, ...ray, ...light })
    })
    glow(later(synth, 0.3), pitchOf("A5"), 0.1, 0.8)
  },
}
