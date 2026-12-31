import { bar, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** An oilcan: the bottom of it clicks in and out, faster and faster. */
export const slipsmith: Partial<FoeVoice> = {
  windup(synth) {
    ;[0, 0.17, 0.32, 0.44, 0.54, 0.62].forEach((after, i) => {
      const from = i % 2 ? 540 : 390
      const click = { after, length: 0.045, loud: 0.2 + i * 0.015 }
      tone(synth, { type: "triangle", from, to: from * 1.4, ...click })
      noise(synth, { from: 2600, q: 4, ...click, loud: 0.12 })
    })
  },
  strike(synth) {
    // It squirts, and what comes out is thick.
    const squirt = { attack: 0.02, length: 0.24, loud: 0.3, q: 2.4 }
    noise(synth, { from: 2600, to: 620, ...squirt })
    tone(synth, { from: 720, to: 190, length: 0.2, loud: 0.24 })
  },
  hit(synth) {
    bar(synth, { pitch: vary(460, 0.05), length: 0.14, loud: 0.3 })
  },
  fell(synth) {
    // Its lid goes on rolling.
    for (let i = 0; i < 7; i += 1) {
      const lid = { after: 0.12 + i * 0.075 - i * i * 0.004, length: 0.05 }
      bar(synth, {
        pitch: vary(880 + i * 30, 0.02),
        loud: 0.16 - i * 0.015,
        ...lid,
      })
    }
  },
}
