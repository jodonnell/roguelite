import { breath, squeak } from "../materials"
import { bar, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const hoot = (synth: Synth, pitch: number, loud: number, after = 0) => {
  const shape = { after, attack: 0.03, hold: 0.06, length: 0.22 }
  const wobble = { rate: 6, depth: pitch / 40 }
  tone(synth, { from: pitch * 1.12, to: pitch, wobble, loud, ...shape })
  noise(synth, { from: pitch * 2, q: 5, loud: loud * 0.5, ...shape })
}

/** In seconds after it has begun: as it is seen to clap its ears shut. */
const LAST_SIGN_AT = 1.1
/** It fills itself in three gulps, and each pushes its horn out by one more piece. */
const GULPS = [0.18, 0.42, 0.66]

/** All ears, and a horn: it pricks them up, fills its lungs, and shuts its ears. */
export const eavesdropper: Partial<FoeVoice> = {
  windup(synth) {
    // Who was that?
    squeak(synth, { from: 540, to: 980, length: 0.09, loud: 0.2 })
    for (const [i, after] of GULPS.entries()) {
      // Through a horn, so it is all in the nose.
      const from = 340 + i * 130
      const lungs = { after, attack: 0.13, length: 0.08 }
      noise(synth, { from, to: from * 2, q: 7, loud: 0.8 + i * 0.1, ...lungs })
      tone(synth, { from: from / 2, to: from, loud: 0.16 + i * 0.04, ...lungs })
      const pitch = vary(784 * 1.19 ** i, 0.01)
      bar(synth, { pitch, after: after + 0.17, length: 0.12, loud: 0.17 })
    }
    // It can hardly hold all that.
    const wobble = { rate: 13, depth: 22 }
    const strain = { after: 0.9, attack: 0.12, length: 0.08, loud: 0.15 }
    tone(synth, { from: 430, to: 520, wobble, ...strain })
    // The last sign: both ears, one on each side.
    for (const after of [LAST_SIGN_AT, LAST_SIGN_AT + 0.035]) {
      noise(synth, { from: 1500, to: 380, after, length: 0.07, loud: 0.5 })
      tone(synth, { from: 250, to: 120, after, length: 0.09, loud: 0.3 })
    }
  },
  strike(synth) {
    hoot(synth, vary(440, 0.02), 0.34, 0.03)
    tone(synth, { from: 220, to: 196, after: 0.03, length: 0.3, loud: 0.2 })
  },
  // Nothing is left in it, and it gets that back in two long breaths.
  rest(synth) {
    for (const after of [0.06, 0.38])
      breath(synth, {
        from: 420,
        to: 900,
        after,
        attack: 0.1,
        length: 0.18,
        loud: 0.11,
      })
  },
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
