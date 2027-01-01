import { beats, breath, creak, mumble, thump } from "../materials"
import { pitchOf } from "../scale"
import { bell, later } from "../synth"
import type { LordSound } from "./sound"

export const insomniarch: LordSound = {
  piece: "oneNote",
  warnings: {
    clocks: 0.6,
    crook: 2.29,
    sheep: 1.3,
    snuff: 1.1,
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
}
