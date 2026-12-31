import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A few loose pages: three quick pairs of flicks, as of a nervous thumb. */
export const leaflet: Partial<FoeVoice> = {
  windup(synth) {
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
}
