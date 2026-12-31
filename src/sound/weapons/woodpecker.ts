import { noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** After so many hits it can't get any angrier. */
const ANGRIEST = 12

/**
 * Dry knocks on wood. They come eight times in a second, so each is as short and as
 * small as it can be, and a peck at nothing is only a breath.
 */
export const woodpecker: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const peck = { after: windupSeconds, attack: 0.008, length: 0.02 }
    noise(synth, { from: vary(1100, 0.15), loud: 0.4, ...peck })
  },
  hit(synth, { streak }) {
    const anger = Math.min(1, streak / ANGRIEST)
    const from = vary(520 * (1 + anger * 0.9), 0.05)
    const knock = { from, to: from * 0.82, length: 0.032 }
    tone(synth, { type: "triangle", loud: 0.62, ...knock })
    noise(synth, { from: from * 3, q: 1.5, length: 0.012, loud: 0.3 })
  },
  taken(synth) {
    let after = 0
    for (let i = 0; i < 9; i += 1) {
      const from = vary(560 + i * 22, 0.03)
      const loud = 0.36 - i * 0.014
      tone(synth, { type: "triangle", from, after, length: 0.035, loud })
      after += 0.075 - i * 0.004
    }
  },
}
