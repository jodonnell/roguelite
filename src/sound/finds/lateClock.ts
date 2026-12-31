import { bar, noise, tone } from "../synth"
import type { FindVoice } from "./voice"

export const lateClock: FindVoice = {
  /** A tick for each bit of the wound that comes late. */
  counts(synth, { count, isMore }) {
    if (isMore) return
    const from = count % 2 ? 1150 : 920
    tone(synth, { type: "triangle", from, length: 0.025, loud: 0.13 })
    noise(synth, { from: 3300, q: 3, length: 0.015, loud: 0.1 })
  },
  /** It is forgiven, and dares to ring. */
  acts(synth) {
    bar(synth, { pitch: 1175, length: 0.3, loud: 0.13 })
    bar(synth, { pitch: 1175, after: 0.11, length: 0.35, loud: 0.07 })
  },
}
