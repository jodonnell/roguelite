import { beats, knock, mumble } from "../materials"
import { pitchOf } from "../scale"
import { bell } from "../synth"
import type { LordSound } from "./sound"

export const butlerfly: LordSound = {
  piece: "stairs",
  warnings: {
    china: 1.2,
    cloche: 0.7,
    napkin: 1.85,
    above: 1.18,
    round: 0.8,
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
}
