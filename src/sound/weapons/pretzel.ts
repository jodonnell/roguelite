import { noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Its crust crackles in this many places. */
const CRUMBS = 4

/** Fresh from the oven: it whirrs through its three holes, and its crust cracks. */
export const pretzel: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    // Each turn of it is a small puff, slower and slower.
    let after = windupSeconds
    for (let i = 0; i < 9; i += 1) {
      const puff = { after, attack: 0.012, length: 0.03 }
      const from = vary(920 - i * 45, 0.05)
      noise(synth, { from, q: 3, loud: 0.75 - i * 0.06, ...puff })
      after += 0.036 + i * 0.004
    }
  },
  hit(synth) {
    for (let i = 0; i < CRUMBS; i += 1) {
      const crumb = { after: vary(i * 0.022, 0.4), length: 0.022 }
      const from = vary(1500, 0.3)
      noise(synth, { from, q: 1.6, loud: 0.6 - i * 0.1, ...crumb })
    }
    tone(synth, { from: vary(330), to: 210, length: 0.06, loud: 0.3 })
  },
  taken(synth) {
    for (let i = 0; i < 6; i += 1) {
      const crust = { after: i * 0.03, length: 0.025, loud: 0.26 }
      noise(synth, { from: vary(1500, 0.3), q: 1.6, ...crust })
    }
    // Two warm notes: it is far from home.
    const home = { type: "triangle", attack: 0.03, loud: 0.17 } as const
    tone(synth, { from: 440, after: 0.2, length: 0.25, ...home })
    tone(synth, { from: 349, after: 0.4, length: 0.5, ...home })
  },
}
