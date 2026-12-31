import { boom, creak, knock } from "./matter"
import type { FurnitureVoice } from "./voice"

export const turnpole: FurnitureVoice = {
  told: {
    /** Nobody has oiled it since the doves left. */
    turn(synth) {
      knock(synth, { pitch: 250, loud: 0.26 })
      const long = { after: 0.06, length: 0.55, slips: [15, 48] } as const
      creak(synth, { from: 430, to: 680, loud: 0.52, ...long })
      const end = { after: 0.66, length: 0.3, slips: [44, 14] } as const
      creak(synth, { from: 640, to: 390, loud: 0.42, ...end })
      boom(synth, { after: 0.99, pitch: 105, loud: 0.17 }, 0.08)
    },
  },
}
