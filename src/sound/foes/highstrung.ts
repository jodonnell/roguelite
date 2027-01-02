import { DOWNED } from "@/src/sim/foes/swoop"
import { WINDUP } from "@/src/sim/foes/highstrung"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, boing, breath, flap, flick, squeak } from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const [TUGS, TAUT, FOLDS] = [WINDUP.tugs, WINDUP.taut, WINDUP.folds].map(
  (steps) => steps / STEPS_PER_SECOND,
)

/** Silk in the wind, and nerves like the strings of a fiddle. */
export const highstrung: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 4 !== 2) return
    flap(synth, { pitch: 1100, loud: 0.08 })
    flap(synth, { pitch: 1300, loud: 0.06, after: 0.11 })
  },
  windup(synth) {
    // That tug again!
    boing(synth, { from: 660, to: 590, loud: 0.3, length: 0.12 })
    // The wind takes it up.
    const rises = { after: TUGS, attack: TAUT - TUGS, length: 0.12 }
    breath(synth, { from: 420, to: 1500, loud: 0.3, ...rises })
    flap(synth, { pitch: 1700, loud: 0.42, after: TAUT, length: 0.07 })
    // It stands there taut, and hums higher and higher.
    const hums = { after: TUGS, attack: (FOLDS - TUGS) * 0.9, length: 0.07 }
    const wobble = { rate: 13, depth: 14 }
    const string = { type: "triangle", wobble, ...hums } as const
    tone(synth, { from: 294, to: 880, loud: 0.2, ...string })
    tone(synth, { from: 441, to: 1320, loud: 0.07, ...string })
    // It folds: a fan that is clapped shut.
    for (const [i, after] of beats(5, 0.13).entries())
      flick(synth, { pitch: 1500 + i * 260, loud: 0.34, after: FOLDS + after })
  },
  strike(synth) {
    noise(synth, { from: 1100, to: 3600, length: 0.4, loud: 0.32, q: 2 })
    tone(synth, { from: 1180, to: 390, length: 0.4, loud: 0.1, attack: 0.05 })
  },
  rest(synth, { attack }) {
    if (attack === DOWNED) return
    // It opens, and floats down, and sighs.
    flap(synth, { pitch: 900, loud: 0.4, length: 0.14 })
    for (const after of [0.2, 0.42])
      flap(synth, { pitch: 620, loud: 0.12, after, length: 0.14 })
    const sighs = { after: 0.66, attack: 0.1, length: 0.35, loud: 0.1 }
    tone(synth, { type: "triangle", from: 520, to: 300, ...sighs })
  },
  hit(synth) {
    flick(synth, { pitch: 2300, loud: 0.4 })
    boing(synth, { from: vary(520, 0.1), to: 430, loud: 0.16, length: 0.16 })
  },
  fell(synth) {
    // The last string snaps.
    boing(synth, { from: 880, to: 220, loud: 0.26, after: 0.06, length: 0.4 })
  },
  antics: {
    downed(synth) {
      // Every string of it at once, and then it spins down.
      for (const from of [392, 494, 740])
        boing(synth, { from, to: from * 0.8, loud: 0.2, length: 0.45 })
      for (const after of beats(5, 0.5, 0.7))
        flap(synth, { pitch: 1000, loud: 0.2, after: 0.1 + after })
      squeak(synth, {
        from: 1100,
        to: 420,
        loud: 0.14,
        after: 0.1,
        length: 0.4,
      })
    },
  },
}
