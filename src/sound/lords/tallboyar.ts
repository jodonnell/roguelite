import { beats, creak, jingle, knock } from "../materials"
import { later } from "../synth"
import type { LordSound } from "./sound"

export const tallboyar: LordSound<"tallboyar"> = {
  piece: "tallboyar",
  warnings: {
    leans: 1.3,
    shuts: 0.73,
  },
  door: {
    evened: 1.4,
    /** Somebody opens one drawer after the other, and doesn't find it. */
    through(synth, beat) {
      for (const [i, after] of beats(beat % 2 ? 2 : 3, 1.1).entries()) {
        creak(synth, {
          from: 120 + i * 14,
          to: 160,
          after,
          length: 0.22,
          loud: 0.16,
        })
        knock(synth, { pitch: 190 + i * 30, after: after + 0.27, loud: 0.3 })
      }
    },
    opens(synth) {
      for (const [i, after] of beats(8, 0.7).entries()) {
        knock(synth, { pitch: 180 + i * 34, after, loud: 0.34 })
      }
      jingle(later(synth, 0.74), 3, 0.06)
    },
  },
  shots: {},
}
