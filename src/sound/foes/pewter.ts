import { beats, click, creak, knock, thump } from "../materials"
import { bar, noise, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A pew of pewter: it rears up on its end, and groans until it tips. */
export const pewter: Partial<FoeVoice> = {
  windup(synth) {
    // One long groan of metal, with a pause for breath before the edge.
    creak(synth, { from: 98, to: 250, attack: 0.62, length: 0.05, loud: 0.72 })
    bar(synth, { pitch: 262, after: 0.02, length: 0.2, loud: 0.2 })
    bar(synth, { pitch: 392, after: 0.66, length: 0.2, loud: 0.3 })
  },
  strike(synth) {
    noise(synth, { from: 300, to: 900, attack: 0.16, length: 0.1, loud: 0.34 })
    thump(synth, 58, 0.5, 0.2, 0.2)
    bar(synth, { pitch: 175, length: 0.42, loud: 0.42 })
    bar(synth, { pitch: 247, after: 0.02, length: 0.3, loud: 0.2 })
  },
  rest(synth) {
    // On its back, and its paws can't reach the floor.
    for (const after of beats(9, 1)) {
      click(synth, { pitch: vary(640, 0.12), loud: 0.1, after: 0.25 + after })
    }
  },
  clang(synth) {
    bar(synth, { pitch: vary(262, 0.03), length: 0.34, loud: 0.42 })
    noise(synth, { from: 1300, q: 0.8, length: 0.03, loud: 0.24 })
  },
  hit(synth) {
    // The cushion, and then the rest of it.
    noise(synth, { filter: "lowpass", from: 700, length: 0.12, loud: 0.5 })
    bar(synth, { pitch: vary(330, 0.04), length: 0.14, loud: 0.26 })
  },
  fell(synth) {
    bar(synth, { pitch: 196, after: 0.05, length: 0.7, loud: 0.26 })
    for (const after of [0.2, 0.31, 0.38]) {
      knock(synth, { pitch: vary(260, 0.1), loud: 0.18, after })
    }
  },
}
