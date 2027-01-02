import { noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A few loose pages: three quick pairs of flicks, as of a nervous thumb. */
export const leaflet: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.62)
    ;[0, 0.055, 0.17, 0.225, 0.34, 0.395].forEach((after, i) => {
      const from = i % 2 ? 2900 : 2100
      noise(synth, { from, after, length: 0.032, loud: 0.27, q: 2.4 })
      const pip = { after, length: 0.03, loud: 0.13 + i * 0.012 }
      tone(synth, { type: "triangle", from: 620 + i * 70, ...pip })
    })
  },
  strike(synth) {
    const skip = { length: 0.11, loud: 0.12 }
    tone(synth, { type: "triangle", from: vary(560), to: 1050, ...skip })
    noise(synth, { from: 1500, to: 2600, length: 0.1, loud: 0.13 })
  },
  rest(synth) {
    noise(synth, { from: 1200, length: 0.035, loud: 0.12 })
  },
  hit(synth) {
    noise(synth, { from: vary(2300, 0.1), length: 0.06, loud: 0.24, q: 0.8 })
  },
  antics: {
    // It goes up in one breath, and crackles.
    kindled(synth) {
      const whoosh = { attack: 0.06, length: 0.3, loud: 0.34, q: 0.8 }
      noise(synth, { from: 420, to: 2100, ...whoosh })
      for (let i = 0; i < 6; i += 1) {
        const crackle = { after: 0.1 + i * vary(0.055, 0.3), length: 0.02 }
        noise(synth, { from: vary(3200, 0.3), loud: 0.24, q: 3, ...crackle })
      }
    },
    burnt(synth) {
      const sigh = { attack: 0.05, length: 0.45, loud: 0.2, q: 0.7 }
      noise(synth, { from: 1900, to: 380, ...sigh })
    },
  },
}
