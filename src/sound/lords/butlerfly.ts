import { beats, gulp, knock, mumble, thump } from "../materials"
import { pitchOf } from "../scale"
import { bell, noise, vary } from "../synth"
import type { LordSound } from "./sound"

export const butlerfly: LordSound<"butlerfly"> = {
  piece: "butlerfly",
  warnings: {
    china: 1.2,
    cloche: 0.7,
    lid: 1,
    napkin: 1.85,
    above: 1.18,
    tray: 1.2,
    soup: 1,
  },
  door: {
    evened: 1.9,
    /** He lays the table, and puts one fork straight. */
    through(synth, beat) {
      for (const after of beats(beat % 2 ? 3 : 5, 1.4)) {
        const china = { after, length: 0.14, loud: 0.15, bent: 0.05 }
        bell(synth, { pitch: pitchOf(beat % 2 ? "A4" : "D5"), ...china })
        knock(synth, { pitch: 240, after: after + 0.02, loud: 0.12 })
      }
    },
    opens(synth) {
      const dome = { length: 0.9, loud: 0.34, bent: 0.02 }
      bell(synth, { pitch: pitchOf("D4"), ...dome })
      const ahem = { pitch: 196, syllables: 2, after: 0.5, apart: 0.16 }
      mumble(synth, { ...ahem, loud: 0.16, cutoff: 900 })
    },
  },
  shots: {
    broth(synth) {
      gulp(synth, { from: 300, to: 90, length: 0.16, loud: 0.34 })
      noise(synth, { from: 1100, to: 400, length: 0.2, loud: 0.3, q: 1.2 })
    },
    /** Silver that has met a wall, or him. */
    tray(synth) {
      bell(synth, {
        pitch: vary(523, 0.03),
        length: 0.7,
        loud: 0.3,
        bent: 0.03,
      })
      thump(synth, 120, 0.3, 0.12)
    },
    plate(synth) {
      noise(synth, { from: 3000, to: 1200, length: 0.08, loud: 0.26, q: 0.8 })
      for (const after of [0, 0.05, 0.11]) {
        const pitch = vary(1480, 0.16)
        bell(synth, { pitch, after, length: 0.12, loud: 0.18, bent: 0.05 })
      }
    },
    pudding(synth) {
      thump(synth, 78, 0.5, 0.26)
      gulp(synth, { from: 210, to: 60, length: 0.24, loud: 0.4 })
    },
    /** The last drops of it. */
    splash: (synth) =>
      noise(synth, { from: 900, to: 500, length: 0.08, loud: 0.06 }),
  },
}
