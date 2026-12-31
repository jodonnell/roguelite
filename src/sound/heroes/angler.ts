import { tone, vary } from "../synth"
import type { Cry } from "./cry"

/** Something bubbles up from under the boat. */
export const angler: Cry = (synth) => {
  for (const [i, after] of [0, 0.07, 0.15].entries()) {
    const from = vary(230 + i * 70, 0.08)
    tone(synth, { from, to: from * 2, length: 0.07, loud: 0.22, after })
  }
}
