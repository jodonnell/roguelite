import { rising } from "../scale"
import { noise, tone } from "../synth"
import type { FindVoice } from "./voice"

export const duchessCushion: FindVoice = {
  /** A spring, a note higher with each bounce. */
  acts(synth, { count }) {
    const to = rising(Math.max(0, count - 1))
    const wobble = { rate: 27, depth: to * 0.05 }
    const spring = { attack: 0.006, length: 0.24, loud: 0.2 }
    tone(synth, { type: "triangle", from: to / 2, to, wobble, ...spring })
    const puff = { attack: 0.02, length: 0.12, loud: 0.13 }
    noise(synth, { from: 850, to: 420, q: 0.7, ...puff })
  },
}
