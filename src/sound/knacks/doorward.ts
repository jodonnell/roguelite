import { tinkle } from "../glass"
import { later, noise, type Synth, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

const wood = (synth: Synth, from: number, loud: number, length: number) => {
  tone(synth, { from, to: from * 0.5, length, loud })
  noise(synth, { from: 700, length: length * 0.6, loud: loud * 0.6 })
}

/** Plain sounds, until the door gets a voice of its own. Each turn is deeper. */
const burst = (turns: number) => (synth: Synth) => {
  wood(synth, 124 - turns * 8, 0.5 + turns * 0.04, 0.3)
  const boards = { length: 0.1, loud: 0.25, cutoff: 1300 }
  tone(synth, { type: "square", from: 260, to: 120, ...boards })
  tinkle(later(synth, 0.05), 2 + turns, 0.05)
}

export const doorward: KnackSounds = {
  "set down"(synth) {
    wood(synth, vary(190), 0.34, 0.1)
    const latch = { after: 0.07, length: 0.04, loud: 0.16, cutoff: 1800 }
    tone(synth, { type: "square", from: 620, to: 420, ...latch })
  },
  ...Object.fromEntries(
    [0, 1, 2, 3, 4, 5].map((turns) => [`burst ${turns}`, burst(turns)]),
  ),
}
