import { noise, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

export const suds: FurnitureVoice = {
  told: {
    /** The tap squeaks, thinks about it, and gushes. */
    pours(synth) {
      for (const [after, from] of [
        [0, 1050],
        [0.11, 1250],
      ]) {
        const squeak = { after, attack: 0.03, length: 0.06, loud: 0.09 }
        tone(synth, { type: "triangle", from, to: from * 1.25, ...squeak })
        noise(synth, { from: from * 2, q: 12, ...squeak })
      }
      const gush = { after: 0.22, attack: 0.12, hold: 0.7, length: 0.75 }
      noise(synth, { from: 650, to: 1150, q: 0.6, loud: 0.12, ...gush })
      noise(synth, { from: 2600, to: 3400, q: 0.6, loud: 0.016, ...gush })
      // What it runs into fills up.
      for (let i = 0; i < 9; i += 1) {
        const glug = { after: vary(0.35 + i * 0.13, 0.12), length: 0.06 }
        const from = 190 + i * 32
        tone(synth, { from, to: from * 1.7, loud: 0.14, ...glug })
      }
    },
  },
}
