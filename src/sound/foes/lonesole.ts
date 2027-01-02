import { beats, creak, flap, thump } from "../materials"
import { noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** An old boot on a lace, which is wound up with a creak at each turn. */
export const lonesole: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.41)
    beats(4, 0.5, 1.3).forEach((after, i) => {
      const from = 230 + i * 75
      const turn = { after, attack: 0.05, length: 0.055 }
      creak(synth, { from, to: from * 1.35, loud: 0.62, ...turn })
    })
  },
  strike(synth) {
    // It whistles down.
    tone(synth, { from: 880, to: 300, attack: 0.03, length: 0.24, loud: 0.17 })
    noise(synth, {
      from: 1500,
      to: 600,
      attack: 0.05,
      length: 0.18,
      loud: 0.16,
    })
  },
  rest(synth, { attack }) {
    if (attack === "climbs") return
    // The sole claps: flat, and with all of the leather in it.
    noise(synth, { from: 900, q: 0.6, attack: 0.002, length: 0.06, loud: 0.5 })
    thump(synth, 82, 0.4, 0.12, 0.2)
  },
  hit(synth) {
    noise(synth, { from: vary(620, 0.1), q: 0.8, length: 0.08, loud: 0.46 })
    creak(synth, { from: 300, to: 220, attack: 0.02, length: 0.07, loud: 0.2 })
  },
  fell(synth) {
    flap(synth, { pitch: 700, loud: 0.26, after: 0.2 })
    flap(synth, { pitch: 520, loud: 0.2, after: 0.36 })
  },
  antics: {
    /** On a friend. It says so. */
    treads(synth) {
      thump(synth, 96, 0.44, 0.12, 0.2)
      const ow = { after: 0.05, attack: 0.02, length: 0.14, loud: 0.17 }
      tone(synth, { type: "triangle", from: 640, to: 380, ...ow })
    },
  },
}
