import { click, mumble, thump } from "../materials"
import { later } from "../synth"
import type { LordSound } from "./sound"

export const notarantula: LordSound<"notarantula"> = {
  // What she reads out is said again, word for word, and comes nearer each time.
  piece: "notarantula",
  warnings: {
    bath: 0.88,
    carpet: 1.16,
    cat: 0.88,
  },
  door: {
    evened: 1.8,
    /** She reads to nobody, and puts her seal under it. */
    through(synth, beat) {
      mumble(synth, { pitch: 392, syllables: beat % 2 ? 6 : 4, loud: 0.15 })
      thump(later(synth, 1.1), 120, 0.3, 0.14)
    },
    opens(synth) {
      for (const [i, after] of [0, 0.12, 0.24, 0.36].entries()) {
        click(synth, { pitch: 1100 + i * 200, after, loud: 0.2 })
      }
      mumble(later(synth, 0.5), { pitch: 494, syllables: 2, loud: 0.26 })
    },
  },
  shots: {},
}
