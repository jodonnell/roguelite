import {
  beats,
  breath,
  creak,
  flap,
  jingle,
  mumble,
  squeak,
  thump,
} from "../materials"
import { pitchOf } from "../scale"
import { bell, later, vary } from "../synth"
import type { LordSound } from "./sound"

export const insomniarch: LordSound<"insomniarch"> = {
  piece: "insomniarch",
  warnings: {
    clocks: 0.6,
    crook: 2.29,
    sheep: 1.3,
    snuff: 1.1,
    topple: 1.2,
  },
  door: {
    evened: 1.8,
    /** He walks up and down. Now and then he stops, and counts, and it is no use. */
    through(synth, beat) {
      for (const after of beats(4, 1.2)) {
        thump(later(synth, after), 84, 0.3, 0.09)
        creak(synth, { from: 130, to: 160, after, length: 0.1, loud: 0.07 })
      }
      if (beat % 2 === 0) return
      const counts = { pitch: 131, syllables: 3, after: 1.5, apart: 0.3 }
      mumble(synth, { ...counts, loud: 0.16, cutoff: 600 })
    },
    opens(synth) {
      breath(synth, { from: 300, to: 620, attack: 0.3, length: 0.3, loud: 0.3 })
      bell(synth, { pitch: pitchOf("G4"), after: 0.5, length: 1, loud: 0.2 })
    },
  },
  shots: {
    /** A spring, and a small bell that is offended. */
    alarm(synth) {
      bell(synth, {
        pitch: vary(1175, 0.04),
        length: 0.24,
        loud: 0.16,
        bent: 0.04,
      })
      jingle(synth, 3, 0.1, 0.05)
    },
    /** It was only a dream, and mostly wool. */
    sheep(synth) {
      flap(synth, { pitch: 620, loud: 0.3, length: 0.1 })
      squeak(synth, {
        from: 466,
        to: 392,
        after: 0.04,
        length: 0.12,
        loud: 0.16,
      })
    },
  },
}
