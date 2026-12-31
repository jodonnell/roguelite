import { bar, noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Tin: whoever is hit goes "bonk", and the pitch of that drops. */
export const ladle: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.04)
    const scoop = { after, attack: 0.04, length: 0.13 }
    noise(synth, { from: vary(900, 0.1), to: 1500, q: 4, loud: 0.5, ...scoop })
  },
  hit(synth) {
    const from = vary(740, 0.06)
    const bonk = { from, to: from * 0.62, length: 0.13, loud: 0.62 }
    tone(synth, { type: "triangle", ...bonk })
    tone(synth, { from: from * 2.6, length: 0.05, loud: 0.2 })
  },
  taken(synth) {
    bar(synth, { pitch: 698, length: 0.4, loud: 0.17 })
    // There is still some in it.
    const rest = { after: 0.16, length: 0.12, loud: 0.26 }
    tone(synth, { from: 175, to: 350, ...rest })
    tone(synth, { from: 220, to: 466, ...rest, after: 0.29 })
  },
}
