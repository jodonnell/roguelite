import { tinkle } from "../glass"
import { click, flick, jingle } from "../materials"
import { pitchOf } from "../scale"
import { bar, bell, vary } from "../synth"
import type { LordSound } from "./sound"

export const tollcrab: LordSound<"tollcrab"> = {
  warnings: {
    clap: 1.2,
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
    scuttle: 0.61,
    swing: 1.95,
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
  shots: {
    bell: (synth) => bell(synth, { pitch: 294, length: 0.6, loud: 0.26 }),
    chip(synth) {
      const pitch = vary(1175, 0.04)
      bell(synth, { pitch, length: 0.25, loud: 0.17, bent: 0.03 })
    },
    clapper: (synth) => bar(synth, { pitch: 196, length: 0.3, loud: 0.34 }),
    shard(synth) {
      tinkle(synth, 3, 0.09)
      flick(synth, { pitch: 1900, loud: 0.17 })
    },
  },
}
