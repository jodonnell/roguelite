import { noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/**
 * Dry knocks on wood. They come eight times in a second, so each is as short and as
 * small as it can be, and a peck at nothing is only a breath.
 */
export const woodpecker: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const peck = { after: windupSeconds, attack: 0.008, length: 0.02 }
    noise(synth, { from: vary(1100, 0.15), loud: 0.4, ...peck })
  },
  hit(synth) {
    const from = vary(520, 0.05)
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
  crafts: {
    // Each peck that goes deeper is a note higher, until it is hollow.
    bores(synth, force) {
      const from = 480 * (1 + force * 0.8)
      tone(synth, { type: "triangle", from, length: 0.05, loud: 0.3 })
    },
    through(synth) {
      tone(synth, {
        type: "triangle",
        from: 240,
        to: 90,
        length: 0.2,
        loud: 0.6,
      })
      noise(synth, { from: 1900, q: 0.8, length: 0.12, loud: 0.5 })
    },
  },
}
