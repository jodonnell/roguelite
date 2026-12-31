import { noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

export const magpie: KnackSounds = {
  /** A blade drawn along something, and a bright tip to it: here it is open. */
  marked(synth) {
    noise(synth, { from: 2400, to: 6200, q: 2, length: 0.09, loud: 0.12 })
    const from = vary(1760, 0.02)
    tone(synth, {
      type: "triangle",
      from,
      after: 0.05,
      length: 0.16,
      loud: 0.1,
    })
  },
}
