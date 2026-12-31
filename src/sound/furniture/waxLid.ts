import { noise, type Synth, tone, vary } from "../synth"
import { splinters } from "./matter"
import type { FurnitureVoice } from "./voice"

/** A thin crust, like that of ice, but it is warm: nothing of it is sharp. */
const crack = (synth: Synth, after: number, loud: number) => {
  const thin = { after, attack: 0.002, length: 0.04, loud }
  noise(synth, { from: vary(1250, 0.2), q: 1.5, ...thin })
  tone(synth, { type: "triangle", from: vary(520, 0.1), to: 330, ...thin })
}

export const waxLid: FurnitureVoice = {
  told: {
    cracks(synth) {
      ;[0, 0.04, 0.13].forEach((after, i) =>
        crack(synth, after, 0.3 - i * 0.06),
      )
    },
    breaks(synth) {
      ;[0, 0.03, 0.07].forEach((after) => crack(synth, after, 0.36))
      splinters(synth, { after: 0.05, count: 9, over: 0.35, loud: 0.17 }, 560)
      // What was under it breathes out.
      const warm = { after: 0.06, attack: 0.05, length: 0.24, loud: 0.26 }
      noise(synth, { filter: "lowpass", from: 700, to: 260, ...warm })
    },
  },
}
