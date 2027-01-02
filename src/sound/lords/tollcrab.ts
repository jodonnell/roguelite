import { click, jingle } from "../materials"
import { pitchOf } from "../scale"
import { bar, bell, vary } from "../synth"
import type { LordSound } from "./sound"

export const tollcrab: LordSound<"tollcrab"> = {
  warnings: {
    clap: 1.17,
    clapper: 1.4,
    clapperAgain: 1.2,
    drop: 0.92,
    fetch: 0.95,
    guest: 1.01,
    hang: 1.48,
    nip: 0.98,
    nipAgain: 1.02,
    peal: 0.86,
    pounce: 1.77,
    pounceAgain: 1.53,
    pull: 1.6,
    scuttle: 0.64,
    swing: 1.58,
    toll: 1.63,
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
  },
}
