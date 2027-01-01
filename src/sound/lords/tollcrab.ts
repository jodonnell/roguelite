import { click, jingle } from "../materials"
import { pitchOf } from "../scale"
import { bell } from "../synth"
import type { LordSound } from "./sound"

export const tollcrab: LordSound = {
  warnings: {
    clapper: 1.52,
    clapperAgain: 1.32,
    drop: 0.89,
    fetch: 0.86,
    hang: 1.31,
    nipAgain: 0.9,
    peal: 0.86,
    pounce: 2.95,
    pounceAgain: 2.82,
    pull: 2.08,
    rebound: 1.4,
    scuttle: 0.61,
    toll: 1.66,
  },
  door: {
    evened: 1.5,
    /** His bell rocks as he turns over, and now and then he counts. */
    through(synth, beat) {
      if (beat % 3 === 2) {
        jingle(synth, 5, 0.05, 0.17)
        return
      }
      bell(synth, { pitch: pitchOf("D3"), length: 2.2, loud: 0.26, bent: 0.01 })
      for (const after of [0.9, 1.05]) {
        click(synth, { pitch: 420, loud: 0.07, after })
      }
    },
    opens(synth) {
      bell(synth, { pitch: pitchOf("D3"), length: 1.8, loud: 0.4, bent: 0.012 })
    },
  },
}
