import { noise, tone } from "../synth"
import type { FindVoice } from "./voice"

export const cometOnALeash: FindVoice = {
  /** A small hiss, with a yap in it: it is let out in another room. */
  comes(synth) {
    const hiss = { attack: 0.08, length: 0.4, loud: 0.07 }
    noise(synth, { from: 5200, to: 3000, q: 1, ...hiss })
    for (const after of [0.16, 0.28]) {
      const yap = { after, attack: 0.006, length: 0.05, loud: 0.13 }
      tone(synth, { type: "triangle", from: 760, to: 1240, ...yap })
    }
  },
}
