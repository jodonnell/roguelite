import { chime, click, creak, flick, pop, squeak, thump } from "../materials"
import { later, vary } from "../synth"
import type { FoeVoice } from "./voice"

/**
 * A letter as large as a dog: it ticks as a typewriter does. Its mouth creaks open, its teeth
 * chatter faster and faster, and the bell rings as at the end of a line. Then it leaps.
 */
export const alphabite: Partial<FoeVoice> = {
  windup(synth) {
    squeak(synth, { from: 620, to: 1150, loud: 0.13, length: 0.07 })
    creak(synth, {
      from: 120,
      to: 260,
      loud: 0.34,
      after: 0.15,
      attack: 0.26,
      length: 0.12,
    })
    // It chatters up to where the bell rings.
    for (const [i, after] of [0.5, 0.58, 0.65, 0.71, 0.76, 0.8].entries())
      click(synth, { pitch: 760 + i * 90, loud: 0.16 + i * 0.03, after })
    squeak(synth, {
      from: 420,
      to: 760,
      loud: 0.1,
      after: 0.8,
      attack: 0.14,
      length: 0.06,
    })
  },
  strike(synth) {
    flick(synth, { pitch: 1700, loud: 0.3 })
    squeak(synth, { from: 900, to: 1700, loud: 0.2, length: 0.1 })
  },
  // Its teeth go into the boards, and come out again with a pop.
  rest(synth) {
    thump(synth, 92, 0.32, 0.1, 0.8)
    click(synth, { pitch: 1400, loud: 0.34, after: 0.02 })
    for (const after of [0.36, 0.59, 0.82])
      creak(synth, { from: 210, to: 300, loud: 0.13, after, attack: 0.06 })
  },
  antics: {
    rings: (synth) => {
      chime(synth, vary(2090, 0.02), 0.3, 0.3)
      click(later(synth, 0.01), { pitch: 1500, loud: 0.2 })
    },
    pops: (synth) => pop(synth, { pitch: vary(480, 0.1), loud: 0.24 }),
  },
  hit: (synth) => click(synth, { pitch: vary(1300, 0.1), loud: 0.4 }),
  fell: (synth) => pop(synth, { pitch: vary(620, 0.15), loud: 0.3 }),
}
