import { breath, flap, pop, thump } from "../materials"
import { bar, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** Air between a finger and two lips. */
const shh = (synth: Synth, length: number, loud: number, after = 0) =>
  noise(synth, {
    from: 3400,
    to: 2500,
    attack: 0.05,
    length,
    loud,
    after,
    q: 0.9,
  })

/** A glove that wants silence: it breathes in, and in, and then: shh. */
export const hushpuppet: Partial<FoeVoice> = {
  windup(synth) {
    // Three taps of a finger on a desk, and all the air that there is.
    for (const [i, after] of [0, 0.13, 0.26].entries()) {
      bar(synth, { pitch: 520 + i * 70, after, length: 0.07, loud: 0.24 })
    }
    breath(synth, {
      from: 500,
      to: 2300,
      after: 0.3,
      attack: 0.34,
      length: 0.12,
      loud: 0.42,
    })
  },
  strike: (synth) => shh(synth, 0.5, 0.32),
  rest(synth, { attack }) {
    if (attack !== "nods") return
    for (const after of [0.3, 1.2]) {
      breath(synth, {
        from: 480,
        to: 260,
        after,
        attack: 0.25,
        length: 0.3,
        loud: 0.16,
      })
      tone(synth, {
        from: 190,
        to: 150,
        after,
        attack: 0.2,
        length: 0.25,
        loud: 0.07,
      })
    }
  },
  hit: (synth) =>
    flap(synth, { pitch: vary(700, 0.08), loud: 0.42, length: 0.09 }),
  fell(synth) {
    shh(synth, 0.7, 0.2, 0.08)
    pop(synth, { pitch: 520, loud: 0.24, after: 0.2 })
  },
  antics: {
    shh(synth) {
      shh(synth, 0.16, 0.4)
      bar(synth, { pitch: 330, length: 0.16, loud: 0.24, after: 0.02 })
    },
  },
}

/** A heavy book comes down flat, and all its pages say so. */
export const tomeLands = (synth: Synth) => {
  thump(synth, 84, 0.5, 0.2, 0.25)
  noise(synth, { from: 1500, to: 400, length: 0.18, loud: 0.34, q: 0.7 })
  flap(synth, { pitch: 900, loud: 0.2, length: 0.12 })
}
