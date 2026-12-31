import { tinkle } from "../glass"
import { pitchOf } from "../scale"
import { later, noise, tone, vary } from "../synth"
import { boom, chain } from "./matter"
import type { FurnitureVoice } from "./voice"

/** How long the chain runs out. Then it falls, and there is nothing to hear. */
const RUNS_OUT = 0.5

export const chandelier: FurnitureVoice = {
  told: {
    cut(synth) {
      noise(synth, { from: 2600, to: 900, length: 0.05, loud: 0.26 })
      // Link by link, faster and faster, and then no more.
      let after = 0.03
      let wait = 0.085
      while (after < RUNS_OUT) {
        const pitch = 760 + after * 900
        chain(synth, { after, count: 1, over: 0, loud: 0.1 }, pitch)
        after += wait
        wait = Math.max(0.026, wait * 0.84)
      }
    },
    /** All the glass there is. */
    crash(synth) {
      boom(synth, { pitch: 52, loud: 0.55 }, 0.35)
      noise(synth, { from: 3300, to: 1700, q: 0.5, length: 0.22, loud: 0.26 })
      for (const note of ["D5", "A5", "D6", "F6", "A6"]) {
        const pane = { attack: 0.002, length: vary(0.7, 0.3), loud: 0.07 }
        tone(synth, { from: vary(pitchOf(note), 0.01), ...pane })
      }
      tinkle(synth, 9, 0.1)
      tinkle(later(synth, 0.16), 9, 0.075)
      tinkle(later(synth, 0.5), 5, 0.045)
    },
  },
}
