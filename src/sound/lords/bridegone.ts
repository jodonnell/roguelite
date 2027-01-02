import { beats, knock, thump } from "../materials"
import { pitchOf } from "../scale"
import { bar, bell } from "../synth"
import type { LordSound } from "./sound"

export const bridegone: LordSound<"bridegone"> = {
  piece: "bridegone",
  warnings: {
    boots: 1.14,
    feet: 1.53,
    bow: 1.4,
    spring: 1.4,
    string: 1.4,
  },
  door: {
    evened: 1.9,
    /** Somebody runs past over the slates, and something comes after him. */
    through(synth, beat) {
      for (const after of beats(7, 0.8)) {
        knock(synth, { pitch: 260, after, loud: 0.14 })
      }
      for (const [i, after] of beats(beat % 2 ? 6 : 4, 0.9).entries()) {
        const pitch = pitchOf(["C5", "F5", "A4"][i % 3])
        const kettle = { after: 0.24 + after, length: 0.1, loud: 0.13 }
        bell(synth, { pitch, bent: 0.05, ...kettle })
      }
    },
    opens(synth) {
      for (const after of beats(6, 0.5)) {
        knock(synth, { pitch: 300, after, loud: 0.2 })
      }
      const kettle = { length: 0.3, loud: 0.3, bent: 0.05 }
      bell(synth, { pitch: pitchOf("F5"), after: 0.6, ...kettle })
    },
  },
  shots: {
    /** A heel, and then the rest of it. */
    boot(synth) {
      thump(synth, 130, 0.4)
      knock(synth, { pitch: 300, after: 0.07, loud: 0.2 })
    },
    /** It has a heel of glass. */
    slipper(synth) {
      bar(synth, { pitch: 988, length: 0.1, loud: 0.24 })
      knock(synth, { pitch: 420, after: 0.05, loud: 0.16 })
    },
  },
}
