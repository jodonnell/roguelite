import { breath, squeak } from "../materials"
import { bar, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const hoot = (synth: Synth, pitch: number, loud: number, after = 0) => {
  const shape = { after, attack: 0.03, hold: 0.06, length: 0.22 }
  const wobble = { rate: 6, depth: pitch / 40 }
  tone(synth, { from: pitch * 1.12, to: pitch, wobble, loud, ...shape })
  noise(synth, { from: pitch * 2, q: 5, loud: loud * 0.5, ...shape })
}

/** A bat with an ear trumpet: a clink, and it fills its lungs. */
export const eavesdropper: Partial<FoeVoice> = {
  windup(synth) {
    bar(synth, { pitch: vary(1174, 0.01), length: 0.16, loud: 0.17 })
    bar(synth, { pitch: vary(880, 0.01), after: 0.1, length: 0.16, loud: 0.19 })
    // Through a trumpet, so it is all in the nose.
    for (const [i, after] of [0.2, 0.42].entries()) {
      const lungs = { after, attack: 0.14, length: 0.08 }
      const from = 420 + i * 160
      noise(synth, { from, to: from * 1.9, q: 7, loud: 0.95, ...lungs })
      tone(synth, { from: from / 2, to: from * 0.95, loud: 0.22, ...lungs })
    }
  },
  strike: (synth) => hoot(synth, vary(440, 0.02), 0.44),
  hit(synth) {
    squeak(synth, { from: 900, to: 620, length: 0.09, loud: 0.3 })
    noise(synth, { from: 700, length: 0.07, loud: 0.26 })
  },
  fell(synth) {
    bar(synth, { pitch: 880, after: 0.12, length: 0.3, loud: 0.13 })
    bar(synth, { pitch: 740, after: 0.24, length: 0.25, loud: 0.09 })
  },
  antics: {
    /** The wall says it again: lower, and as from far away. */
    echoes: (synth) => hoot(synth, 330, 0.3),
    startled(synth) {
      squeak(synth, {
        from: 880,
        to: 1240,
        attack: 0.03,
        length: 0.24,
        loud: 0.3,
      })
      breath(synth, { from: 1500, to: 500, length: 0.2, loud: 0.2 })
    },
  },
}
