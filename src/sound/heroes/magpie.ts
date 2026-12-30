import { tone, vary } from "../synth"
import type { Cry } from "./cry"

/** Two dry squawks. */
export const magpie: Cry = (synth) => {
  for (const after of [0, 0.12]) {
    const from = vary(820, 0.06)
    const wobble = { rate: 68, depth: 260 }
    const shape = { after, attack: 0.012, length: 0.1, loud: 0.17 }
    tone(synth, {
      type: "sawtooth",
      from,
      to: from * 0.7,
      wobble,
      cutoff: 3200,
      ...shape,
    })
  }
}
