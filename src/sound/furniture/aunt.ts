import { noise, type Synth, tone, vary } from "../synth"
import { boom, patter } from "./matter"
import type { FurnitureVoice } from "./voice"

/** One "ha" out of a throat of marble. */
const ha = (synth: Synth, after: number, from: number, loud: number) => {
  const said = { after, attack: 0.018, length: 0.09 }
  const voice = { from, to: from * 0.86, cutoff: 620 }
  tone(synth, { type: "sawtooth", loud, ...voice, ...said })
  // The mouth, and the stone that rubs in it.
  tone(synth, { from: from * 5.2, to: from * 4.4, loud: loud * 0.3, ...said })
  noise(synth, { from: 480, q: 1.6, loud: loud * 0.55, ...said })
}

export const aunt: FurnitureVoice = {
  told: {
    /** She tries not to. */
    laughs(synth) {
      const snort = { attack: 0.06, length: 0.12, loud: 0.26 }
      noise(synth, { from: 260, to: 620, q: 1.6, ...snort })
    },
    /** A girl's giggle, far too low, and the room shakes with it. */
    shakes(synth, { nth }) {
      const high = [1, 1.19, 1.06][nth % 3]
      ;[0, 0.12, 0.23, 0.35, 0.49, 0.66].forEach((after, i) => {
        const from = vary(118 * high * (1 - i * 0.055), 0.03)
        ha(synth, after, from, 0.5 - i * 0.045)
      })
      boom(synth, { pitch: 38, loud: 0.36 }, 0.4)
    },
    /** The string breaks, and they patter down on the boards. */
    pearls(synth) {
      noise(synth, { from: 2500, length: 0.02, loud: 0.17 })
      patter(synth, { after: 0.05, count: 17, over: 1.1, loud: 0.12 }, 1250)
    },
  },
}
