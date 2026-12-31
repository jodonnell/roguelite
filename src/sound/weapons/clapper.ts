import { bar, bell, noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** The tongue of a great bell: iron, and the hum of what it once hung in. */
export const clapper: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const rush = { after: Math.max(0, windupSeconds - 0.08), attack: 0.08 }
    noise(synth, { from: 480, to: 210, length: 0.24, loud: 0.6, ...rush })
    tone(synth, { from: vary(98), to: 147, length: 0.3, loud: 0.7, ...rush })
  },
  hit(synth) {
    bar(synth, { pitch: vary(147, 0.04), length: 0.34, loud: 0.62 })
    bar(synth, { pitch: vary(220, 0.04), length: 0.2, loud: 0.3 })
  },
  taken(synth) {
    bar(synth, { pitch: 147, length: 0.3, loud: 0.38 })
    bell(synth, { pitch: 147, after: 0.12, length: 1.5, loud: 0.38 })
  },
}
