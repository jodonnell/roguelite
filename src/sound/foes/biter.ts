import { noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A book: pages that riffle faster and faster, and covers that snap shut. */
export const biter: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.29)
    let after = 0
    for (let i = 0; i < 9; i += 1) {
      const from = 1300 + i * 170
      noise(synth, { from, after, length: 0.05, loud: 0.2 + i * 0.03, q: 2 })
      after += 0.09 - i * 0.006
    }
    const shape = { attack: 0.4, length: 0.12, loud: 0.05, cutoff: 1800 }
    tone(synth, { type: "sawtooth", from: 210, to: 520, ...shape })
  },
  strike(synth) {
    noise(synth, { from: 900, to: 3200, length: 0.2, loud: 0.26, q: 1.5 })
    const snap = { after: 0.1, length: 0.06 }
    noise(synth, { from: 1300, loud: 0.5, q: 0.8, ...snap })
    tone(synth, { type: "triangle", from: 330, to: 140, loud: 0.3, ...snap })
  },
  rest(synth, { attack }) {
    if (attack !== "stuck") return
    // Its teeth are in the wall, and hum.
    const wobble = { rate: 23, depth: 22 }
    const twang = { length: 0.5, loud: 0.26, cutoff: 1500, wobble }
    tone(synth, { type: "triangle", from: 196, to: 165, ...twang })
  },
  hit(synth) {
    noise(synth, { from: vary(2400, 0.15), length: 0.11, loud: 0.34, q: 0.6 })
  },
  antics: {
    // Three gulps.
    dips(synth) {
      for (const [i, from] of [210, 180, 240].entries()) {
        const gulp = { after: i * 0.09, length: 0.07, loud: 0.26 }
        tone(synth, { from: vary(from), to: from * 2.4, ...gulp })
      }
    },
  },
}
