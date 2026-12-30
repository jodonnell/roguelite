import { tone, vary } from "../synth"
import type { Cry } from "./cry"

/** Oof. */
export const plain: Cry = (synth) => {
  const from = vary(330)
  const shape = { attack: 0.015, length: 0.2, loud: 0.3, cutoff: 1100 }
  tone(synth, { type: "sawtooth", from, to: from * 0.5, ...shape })
}
