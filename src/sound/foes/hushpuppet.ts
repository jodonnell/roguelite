import { breath, flap, pop, thump } from "../materials"
import { bar, noise, type Synth, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** Air between a finger and two lips. */
const shh = (synth: Synth, length: number, loud: number, after = 0) =>
  noise(synth, {
    from: 3400,
    to: 2500,
    attack: 0.05,
    length,
    loud,
    after,
    q: 0.9,
  })

/** A glove that wants silence: it breathes in, and in, and then it puts its finger down. */
export const hushpuppet: Partial<FoeVoice> = {
  windup(synth) {
    // Three taps of a finger on a desk, and all the air that there is.
    for (const [i, after] of [0, 0.16, 0.32].entries()) {
      bar(synth, { pitch: 300 + i * 40, after, length: 0.07, loud: 0.24 })
    }
    breath(synth, {
      from: 500,
      to: 2300,
      after: 0.36,
      attack: 0.66,
      length: 0.14,
      loud: 0.42,
    })
  },
  strike(synth) {
    shh(synth, 0.16, 0.26)
    // All of a finger, on all of a floor.
    thump(synth, 70, 0.6, 0.26, 0.1)
    flap(synth, { pitch: 420, loud: 0.3, length: 0.14, after: 0.1 })
  },
  hit: (synth) =>
    flap(synth, { pitch: vary(480, 0.08), loud: 0.42, length: 0.12 }),
  fell(synth) {
    shh(synth, 0.7, 0.2, 0.08)
    pop(synth, { pitch: 520, loud: 0.24, after: 0.2 })
  },
}
