import { bar, noise, tone, vary } from "../synth"
import { boom, creak, splinters } from "./matter"
import type { FurnitureVoice } from "./voice"

export const mouseTrap: FurnitureVoice = {
  told: {
    /** The warning: a spring is drawn ever tighter, for as long as there is time. */
    creaks(synth) {
      const tighter = { from: 560, to: 1500, slips: [15, 62] } as const
      creak(synth, { length: 1.05, loud: 0.34, ...tighter })
      const steel = { attack: 0.95, length: 0.12, loud: 0.17 }
      const wobble = { rate: 23, depth: 16 }
      tone(synth, { type: "triangle", from: 220, to: 660, wobble, ...steel })
    },
    crash(synth) {
      boom(synth, { pitch: 48, loud: 0.62 }, 0.3)
      noise(synth, { from: 1700, q: 0.6, length: 0.05, loud: 0.5 })
      bar(synth, { pitch: 311, length: 0.5, loud: 0.3 })
      const many = { after: 0.05, count: 6, over: 0.3, loud: 0.12 }
      splinters(synth, many)
      // The bar shivers.
      const shiver = { after: 0.04, length: 0.5, loud: 0.12 }
      tone(synth, { from: 155, wobble: { rate: 19, depth: 14 }, ...shiver })
    },
    winds(synth) {
      tone(synth, { from: 170, to: 260, attack: 0.03, length: 0.1, loud: 0.2 })
    },
  },
  /** A ratchet, tooth by tooth and each a little higher. */
  goes(synth, { bit }) {
    const pitch = vary(420 + bit * 32, 0.02)
    const tooth = { attack: 0.001, length: 0.03 }
    tone(synth, {
      type: "square",
      from: pitch,
      cutoff: 1800,
      loud: 0.1,
      ...tooth,
    })
    noise(synth, { from: 2300, q: 2, loud: 0.13, ...tooth })
  },
}
