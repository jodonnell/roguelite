import { noise, tone, vary } from "../synth"
import type { Cry } from "./cry"

/** An old man's "hrmpf", through a lot of beard. */
export const doorward: Cry = (synth) => {
  const from = vary(205)
  const hrm = { attack: 0.03, length: 0.24, loud: 0.36, cutoff: 700 }
  tone(synth, { type: "sawtooth", from, to: from * 0.78, ...hrm })
  const puff = { after: 0.16, attack: 0.01, length: 0.13, loud: 0.18 }
  noise(synth, { from: 1100, to: 600, q: 0.7, ...puff })
}
