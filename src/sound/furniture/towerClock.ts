import { pitchOf } from "../scale"
import { bell, noise, tone, vary } from "../synth"
import { boom, chain, knock } from "./matter"
import type { FurnitureVoice } from "./voice"

const HOURS = 12

export const towerClock: FurnitureVoice = {
  told: {
    /** The hand moves on. It gets lower towards twelve, so that one can hear it. */
    ticks(synth, { nth }) {
      const hour = nth % HOURS
      const pitch = 820 / 1.09 ** hour
      knock(synth, { pitch, loud: 0.3 + hour * 0.025 })
      const wheel = { after: 0.05, attack: 0.001, length: 0.02, loud: 0.1 }
      noise(synth, { from: pitch * 3, q: 3, ...wheel })
    },
    /** Twelve. */
    strikes(synth) {
      bell(synth, { pitch: pitchOf("D3"), length: 3.4, loud: 0.62 })
      tone(synth, { from: 120, to: 55, length: 0.4, loud: 0.42 })
      boom(synth, { pitch: 47, loud: 0.3 }, 0.3)
    },
  },
  /** Its weights change places, and their chains run over the wheel. */
  goes(synth, { bit }) {
    if (bit === 0) return
    chain(synth, { count: 2, over: 0.08, loud: 0.075 }, bit % 2 ? 620 : 700)
    noise(synth, { from: vary(380, 0.1), q: 2, length: 0.06, loud: 0.1 })
  },
}
