import { beats, click, creak, squeak, thump } from "../materials"
import { bar, later, vary } from "../synth"
import type { LordSound } from "./sound"

export const hundredwight: LordSound<"hundredwight"> = {
  piece: "hundredwight",
  warnings: {
    bowl: 1.2,
    hang: 1.26,
    heave: 1.97,
    leap: 3.05,
    ounces: 1.55,
    plumb: 1.3,
    whirl: 1.23,
  },
  door: {
    evened: 2.2,
    /** A chain runs, and something heavy is set down. */
    through(synth, beat) {
      for (const after of beats(beat % 2 ? 4 : 7, 0.6)) {
        click(synth, { pitch: vary(560, 0.12), after, loud: 0.07 })
      }
      thump(later(synth, 0.8), 44, 0.42, 0.34, 0.1)
      creak(synth, { from: 90, to: 74, after: 1.1, length: 0.3, loud: 0.12 })
    },
    opens(synth) {
      for (const after of beats(9, 0.7)) {
        click(synth, { pitch: vary(640, 0.1), after, loud: 0.13 })
      }
      thump(later(synth, 0.74), 40, 0.5, 0.36, 0.2)
    },
  },
  shots: {
    /** One of the Hundredwight's little ones: iron, and a squeak. */
    ounce(synth) {
      bar(synth, { pitch: vary(988, 0.05), length: 0.09, loud: 0.2 })
      squeak(synth, {
        from: 990,
        to: 700,
        after: 0.03,
        length: 0.06,
        loud: 0.2,
      })
    },
    /** The ring of the Hundredwight falls over. */
    hoop: (synth) => bar(synth, { pitch: 330, length: 0.4, loud: 0.24 }),
    /** And who is heavier than he is. */
    plumb: (synth) => thump(synth, 58, 0.5, 0.26, 0.5),
  },
}
