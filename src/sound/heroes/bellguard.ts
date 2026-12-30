import { bell, vary } from "../synth"
import type { Cry } from "./cry"

/** Its helm is a bell, and rings with its head still in it. */
export const bellguard: Cry = (synth) => {
  bell(synth, { pitch: vary(587, 0.02), length: 1.7, loud: 0.5 })
  // It rocks to and fro, and the clapper hits again.
  bell(synth, { pitch: 587, after: 0.19, length: 1, loud: 0.17 })
  bell(synth, { pitch: 587, after: 0.42, length: 0.7, loud: 0.08 })
}
