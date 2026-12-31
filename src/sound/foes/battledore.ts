import { boing, breath, flap, gulp, knock } from "../materials"
import { pitchOf } from "../scale"
import { bar, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** The strings of its racket, which go on for a moment. */
const twang = (synth: Synth, pitch: number, loud: number, after = 0) => {
  for (const high of [1, 1.5]) {
    const from = vary(pitch * high, 0.01)
    const shape = { after, attack: 0.002, length: 0.24, loud: loud / high }
    tone(synth, { type: "triangle", from, to: from * 0.985, ...shape })
  }
}
const peep = (synth: Synth, from: number, loud: number, after = 0) =>
  gulp(synth, { from, to: from * 1.45, after, length: 0.07, loud })

/** A racket with a chick: it gulps, bends far back, and its strings sing. */
export const battledore: Partial<FoeVoice> = {
  windup(synth, attack) {
    if (attack === "return") {
      // There is hardly time: the frame bends, and that is all.
      boing(synth, {
        from: 220,
        to: 440,
        attack: 0.1,
        length: 0.11,
        loud: 0.34,
      })
      return
    }
    gulp(synth, { from: 210, to: 420, loud: 0.36, length: 0.09 })
    gulp(synth, { from: 260, to: 520, loud: 0.3, after: 0.13, length: 0.09 })
    const bend = { after: 0.24, attack: 0.36, length: 0.12, rate: 11 }
    boing(synth, { from: 196, to: 587, loud: 0.34, ...bend })
  },
  strike(synth) {
    flap(synth, { pitch: 1300, loud: 0.24, length: 0.1 })
    twang(synth, pitchOf("D4"), 0.3, 0.03)
  },
  rest: (synth) =>
    breath(synth, { from: 900, to: 420, length: 0.2, loud: 0.12 }),
  hit(synth) {
    twang(synth, pitchOf("A3"), 0.34)
    knock(synth, { pitch: 420, loud: 0.3 })
  },
  fell(synth) {
    // One string after the other goes.
    for (const [i, note] of ["D5", "A4", "F4", "D4"].entries()) {
      twang(synth, pitchOf(note), 0.2, 0.04 + i * 0.09)
    }
  },
  antics: {
    /** Each time it is hit there is more in it. */
    swats(synth) {
      twang(synth, pitchOf("F4"), 0.32)
      bar(synth, { pitch: 1400, length: 0.03, loud: 0.05 })
      peep(synth, 1320, 0.13, 0.07)
    },
    returned(synth) {
      twang(synth, pitchOf("C5"), 0.34)
      knock(synth, { pitch: 520, loud: 0.26 })
      peep(synth, 1560, 0.16, 0.05)
      peep(synth, 1750, 0.13, 0.15)
    },
  },
}
