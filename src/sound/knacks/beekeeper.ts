import { tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Plain sounds, until the bees get voices of their own. */
export const beekeeper: KnackSounds = {
  whistle(synth) {
    const breath = { attack: 0.015, loud: 0.15 }
    tone(synth, { from: 1500, to: 2350, length: 0.1, ...breath })
    tone(synth, { from: 2350, to: 1900, after: 0.1, length: 0.14, ...breath })
  },
  sting(synth) {
    const from = vary(420, 0.12)
    const buzz = { length: 0.06, loud: 0.07, cutoff: 1500 }
    tone(synth, { type: "sawtooth", from, to: from * 1.5, ...buzz })
  },
}
