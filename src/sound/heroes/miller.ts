import { noise, tone, vary } from "../synth"
import type { Cry } from "./cry"

/** A full sack that falls over, and the flour that comes out. */
export const miller: Cry = (synth) => {
  const from = vary(150)
  const grunt = { attack: 0.02, length: 0.26, loud: 0.36, cutoff: 600 }
  tone(synth, { type: "sawtooth", from, to: from * 0.55, ...grunt })
  const puff = { after: 0.05, attack: 0.05, length: 0.4, loud: 0.2 }
  noise(synth, { from: 1500, to: 700, q: 0.5, ...puff })
}
