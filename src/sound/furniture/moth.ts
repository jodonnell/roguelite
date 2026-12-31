import { noise, type Synth, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

/** A carpet that is beaten slowly. */
const beat = (synth: Synth, after: number, loud: number) => {
  const wing = { after, attack: 0.05, length: 0.15 }
  noise(synth, {
    filter: "lowpass",
    from: vary(520, 0.1),
    to: 210,
    loud,
    ...wing,
  })
  tone(synth, { from: 105, to: 70, loud: loud * 0.6, ...wing })
  const dust = { after: after + 0.05, attack: 0.05, length: 0.13 }
  noise(synth, { from: 1900, q: 0.8, loud: loud * 0.12, ...dust })
}

export const moth: FurnitureVoice = {
  told: {
    takesOff(synth) {
      beat(synth, 0, 0.42)
      beat(synth, 0.28, 0.34)
    },
    /** Gold runs out of its wings, higher with each lamp. */
    sheds(synth, { nth }) {
      const base = 1175 * 2 ** (Math.min(nth, 4) / 6)
      for (const [i, step] of [0, 4, 7].entries()) {
        const from = vary(base * 2 ** (step / 12), 0.01)
        tone(synth, { from, after: i * 0.05, length: 0.16, loud: 0.13 })
      }
    },
  },
  goes(synth, { bit }) {
    if (bit > 1) beat(synth, 0, 0.2)
  },
}
