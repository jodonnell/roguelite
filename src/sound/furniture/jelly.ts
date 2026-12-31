import { noise, type Synth, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

/** Something wet and cold quivers, less and less. */
const quiver = (synth: Synth, from: number, loud: number, length: number) => {
  const wobble = { rate: 11, depth: from * 0.16 }
  const shape = { attack: 0.006, length, loud, cutoff: 1300 }
  tone(synth, { type: "triangle", from, to: from * 0.86, wobble, ...shape })
}
const smack = (synth: Synth, loud: number) =>
  noise(synth, { from: vary(760, 0.1), to: 300, q: 2.2, length: 0.07, loud })

/** How fast it throws who has just stepped on it, and who comes from high up. */
const SOFTLY = 20
const HARD = 36

export const jelly: FurnitureVoice = {
  told: {
    wobbles(synth) {
      smack(synth, 0.2)
      quiver(synth, vary(175, 0.06), 0.24, 0.4)
    },
    /** A wet spring: the higher it throws, the higher it goes. */
    boings(synth, { throws }) {
      const hard = Math.max(0, (throws - SOFTLY) / (HARD - SOFTLY))
      const from = 120 + 50 * hard
      smack(synth, 0.3)
      const wobble = { rate: 19, depth: from * 0.3 }
      const up = { attack: 0.01, length: 0.26 + 0.16 * hard, loud: 0.4 }
      tone(synth, { from, to: from * (3 + 2.2 * hard), wobble, ...up })
      quiver(synth, 160, 0.13, 0.6)
    },
  },
}
