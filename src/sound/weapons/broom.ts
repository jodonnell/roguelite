import { bar, noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Dry straw over a stone floor, and whoever is swept off it into a wall. */
export const broom: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.05)
    const straw = { after, attack: 0.07, length: 0.2, q: 0.6 }
    noise(synth, { from: vary(1900, 0.1), to: 3600, loud: 0.62, ...straw })
    noise(synth, { from: 620, to: 1100, loud: 0.3, ...straw })
  },
  hit(synth) {
    noise(synth, { from: vary(2600, 0.1), to: 900, length: 0.1, loud: 0.8 })
    tone(synth, { from: vary(230), to: 120, length: 0.09, loud: 0.5 })
  },
  taken(synth) {
    for (const after of [0, 0.19]) {
      const stroke = { after, attack: 0.05, length: 0.11, loud: 0.3, q: 0.6 }
      noise(synth, { from: 1700, to: 3300, ...stroke })
    }
    bar(synth, { pitch: 294, after: 0.42, length: 0.12, loud: 0.2 })
  },
  crafts: {
    bump(synth) {
      tone(synth, { from: vary(170), to: 62, length: 0.17, loud: 0.62 })
      noise(synth, { filter: "lowpass", from: 900, length: 0.08, loud: 0.5 })
      bar(synth, { pitch: vary(420, 0.06), length: 0.1, loud: 0.2 })
    },
  },
}
