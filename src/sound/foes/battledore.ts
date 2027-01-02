import { LAST_SIGN, MEETS, WINDUP_STEPS } from "@/src/sim/foes/battledore"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { boing, breath, creak, flap, gulp, knock } from "../materials"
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
/** In seconds after it has begun: as its chick is seen to fly up, and to be met. */
const LAST_SIGN_AT = (WINDUP_STEPS - LAST_SIGN) / STEPS_PER_SECOND
const MEETS_AT = MEETS / STEPS_PER_SECOND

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
    // It starts.
    gulp(synth, { from: 260, to: 620, loud: 0.34, length: 0.07 })
    // Its handle bends, in two pulls, and creaks.
    for (const [after, from] of [
      [0.16, 120],
      [0.42, 160],
    ]) {
      const pull = { after, attack: 0.16, length: 0.08 }
      creak(synth, { from, to: from * 1.5, loud: 0.3, ...pull })
    }
    const bend = { after: 0.18, attack: 0.5, length: 0.14, rate: 11 }
    boing(synth, { from: 147, to: 440, loud: 0.3, ...bend })
    // It holds its breath, and its strings tremble.
    const dread = { after: 0.72, attack: 0.16, length: 0.1, loud: 0.14 }
    tone(synth, {
      type: "triangle",
      from: 587,
      to: 622,
      wobble: { rate: 15, depth: 30 },
      ...dread,
    })
    // The last sign: up goes the chick.
    peep(synth, 1250, 0.24, LAST_SIGN_AT)
    const up = { after: LAST_SIGN_AT + 0.02, attack: 0.05, length: 0.24 }
    tone(synth, { from: 620, to: 1500, loud: 0.16, ...up })
  },
  strike(synth) {
    // All of it comes over, and then its face is there.
    flap(synth, { pitch: 900, loud: 0.3, length: 0.14 })
    twang(synth, pitchOf("D4"), 0.34, MEETS_AT)
    knock(synth, { pitch: 260, loud: 0.24, after: MEETS_AT })
  },
  // Its strings still wobble, and it gets its breath back.
  rest(synth) {
    boing(synth, { from: 190, to: 130, loud: 0.16, length: 0.4, rate: 7 })
    breath(synth, {
      from: 900,
      to: 420,
      length: 0.24,
      loud: 0.12,
      after: 0.2,
    })
  },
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
