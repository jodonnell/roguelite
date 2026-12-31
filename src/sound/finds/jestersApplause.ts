import { noise, vary } from "../synth"
import type { FindVoice } from "./voice"

export const jestersApplause: FindVoice = {
  /** Somebody in gloves claps, and hasn't much to clap about. */
  acts(synth) {
    let after = vary(0.12, 0.6)
    const own = vary(760, 0.2)
    for (let i = 0; i < 5; i += 1) {
      const clap = { after, attack: 0.004, length: 0.035 }
      const loud = vary(0.24, 0.3)
      noise(synth, { from: vary(own, 0.06), q: 1.2, loud, ...clap })
      after += vary(0.15, 0.16)
    }
  },
}
