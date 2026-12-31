import { noise, tone, vary } from "../synth"
import { boom, creak, knock, splinters } from "./matter"
import type { FurnitureVoice } from "./voice"

export const cheese: FurnitureVoice = {
  told: {
    /** The wedge is out, and what is left of it gives way. */
    cut(synth) {
      knock(synth, { pitch: 620, loud: 0.34 })
      knock(synth, { pitch: 480, loud: 0.2, after: 0.11 })
      const bends = { from: 300, to: 190, loud: 0.42 }
      creak(synth, { after: 0.16, length: 0.52, slips: [20, 52], ...bends })
    },
    crash(synth) {
      // It is a cheese after all: more of a thump than of a crack.
      boom(synth, { pitch: 44, loud: 0.62 }, 0.4)
      noise(synth, { from: 420, to: 200, length: 0.18, loud: 0.8, q: 1.1 })
      splinters(synth, { after: 0.05, count: 7, over: 0.5, loud: 0.09 }, 420)
    },
  },
  /** It isn't quite round: a bump for each side of it that comes down. */
  goes(synth, { bit }) {
    const from = vary(bit % 2 ? 74 : 86, 0.05)
    const bump = { length: 0.13, loud: 0.42 }
    tone(synth, { type: "triangle", from: from * 2, to: from, ...bump })
    const rind = { attack: 0.03, length: 0.16, loud: 0.3 }
    noise(synth, { filter: "lowpass", from: 520, to: 300, ...rind })
  },
}
