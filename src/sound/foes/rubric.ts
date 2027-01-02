import {
  boing,
  breath,
  creak,
  flap,
  gulp,
  knock,
  mumble,
  pop,
  squeak,
  thump,
} from "../materials"
import { type Synth, noise, vary } from "../synth"
import type { FoeVoice } from "./voice"

const rubs = (synth: Synth, after: number, loud: number, pitch = 1) => {
  const shape = { after, attack: 0.02, length: 0.05 }
  const from = vary(900 * pitch, 0.08)
  noise(synth, { from, to: from * 1.7, q: 1.4, loud, ...shape })
  squeak(synth, {
    from: 300 * pitch,
    to: 390 * pitch,
    loud: loud * 0.4,
    ...shape,
  })
}

/** When its chin flies up, the last sign before it lets go: as in the drawing. */
const LAST_SIGN = 1.03
/** When its face is out of the sleeve again. */
const POPS = 0.93

/** An eraser: it stretches until it creaks, holds its breath, and snaps along the floor. */
export const rubric: Partial<FoeVoice> = {
  windup(synth) {
    // "Hm?" And it pushes its sleeve back.
    mumble(synth, {
      pitch: 260,
      syllables: 1,
      loud: 0.24,
      bends: 1.5,
      cutoff: 1200,
    })
    const sleeve = { after: 0.16, attack: 0.06, length: 0.07, loud: 0.22 }
    breath(synth, { from: 700, to: 1700, ...sleeve })
    // The back goes up, and rubber doesn't like that.
    creak(synth, { from: 120, to: 175, after: 0.3, loud: 0.26 })
    creak(synth, { from: 150, to: 230, after: 0.52, loud: 0.3 })
    const strains = { after: 0.34, attack: 0.52, length: 0.07, loud: 0.13 }
    squeak(synth, { from: 260, to: 520, ...strains })
    // Nothing for a moment. Then the chin flies up.
    pop(synth, { pitch: 340, loud: 0.44, after: LAST_SIGN })
    const gasps = { after: LAST_SIGN + 0.02, attack: 0.1, length: 0.05 }
    breath(synth, { from: 900, to: 2600, loud: 0.34, ...gasps })
  },
  strike(synth) {
    flap(synth, { pitch: 1100, loud: 0.5, length: 0.1 })
    boing(synth, { from: 330, to: 120, loud: 0.34, length: 0.26, rate: 24 })
    for (let i = 0; i < 7; i += 1)
      rubs(synth, 0.05 + i * 0.07, 0.36 - i * 0.03, i % 2 ? 1.35 : 1.1)
  },
  rest(synth) {
    // It stops, and its sleeve doesn't.
    thump(synth, 110, 0.26, 0.12, 0.3)
    for (const [i, after] of [0.26, 0.44, 0.62].entries()) {
      const pitch = 190 + i * 20
      mumble(synth, { pitch, syllables: 1, loud: 0.2, after, cutoff: 420 })
    }
    pop(synth, { pitch: 300, loud: 0.34, after: POPS })
    for (const after of [POPS + 0.14, POPS + 0.34]) {
      const pants = { attack: 0.07, length: 0.09, loud: 0.11 }
      breath(synth, { from: 1000, to: 500, after, ...pants })
    }
  },
  antics: {
    hops: (synth) =>
      boing(synth, { from: 210, to: 420, loud: 0.2, length: 0.16 }),
    // It looks down. There is nothing there.
    aghast(synth) {
      gulp(synth, { from: 420, to: 190, loud: 0.3, after: 0.14, length: 0.12 })
      const falls = { after: 0.5, attack: 0.03, length: 0.42, loud: 0.16 }
      squeak(synth, { from: 1100, to: 330, ...falls })
    },
    flops(synth) {
      flap(synth, { pitch: 620, loud: 0.5 })
      boing(synth, { from: 150, to: 105, loud: 0.34, length: 0.3, rate: 13 })
    },
  },
  hit: (synth) =>
    boing(synth, { from: vary(250, 0.08), to: 170, loud: 0.4, length: 0.12 }),
  fell(synth) {
    // The sleeve is empty, all of a sudden.
    pop(synth, { pitch: 260, loud: 0.4, after: 0.06 })
    for (const after of [0.2, 0.34, 0.44, 0.5])
      knock(synth, { pitch: vary(420, 0.2), loud: 0.1, after, length: 0.03 })
  },
}
