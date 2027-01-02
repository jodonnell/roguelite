import { click, pop, squeak } from "../materials"
import { vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A letter as large as a mouse: it ticks as a typewriter does, and squeaks. */
export const alphabite: Partial<FoeVoice> = {
  windup(synth) {
    for (const [i, after] of [0, 0.2, 0.37, 0.5, 0.6].entries())
      click(synth, { pitch: 900 + i * 150, loud: 0.3, after })
    const breath = { after: 0.3, attack: 0.3, length: 0.1, loud: 0.12 }
    squeak(synth, { from: 700, to: 1300, ...breath })
  },
  strike: (synth) =>
    squeak(synth, { from: 1200, to: 1800, loud: 0.2, length: 0.08 }),
  hit: (synth) => click(synth, { pitch: vary(1300, 0.1), loud: 0.4 }),
  fell: (synth) => pop(synth, { pitch: vary(620, 0.15), loud: 0.3 }),
}
