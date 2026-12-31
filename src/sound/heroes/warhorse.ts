import { noise, tone, vary } from "../synth"
import type { Cry } from "./cry"

/** A short neigh, and the breath that is left after it. */
export const warhorse: Cry = (synth) => {
  const from = vary(520, 0.05)
  const wobble = { rate: 19, depth: 60 }
  const shape = { type: "sawtooth", cutoff: 2400, wobble } as const
  tone(synth, { ...shape, from, to: from * 0.55, length: 0.26, loud: 0.15 })
  noise(synth, { from: 800, to: 400, length: 0.2, loud: 0.14, after: 0.16 })
}
