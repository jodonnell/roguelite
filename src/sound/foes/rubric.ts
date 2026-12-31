import { beats, boing, flap, gulp, knock, pop, squeak } from "../materials"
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

/** An eraser: it rubs on the spot, faster and faster, and then along. */
export const rubric: Partial<FoeVoice> = {
  windup(synth) {
    beats(9, 0.72, 1.7).forEach((after, i) => {
      rubs(synth, after, 0.2 + i * 0.022, 0.8 + i * 0.07)
    })
  },
  strike(synth) {
    for (let i = 0; i < 7; i += 1)
      rubs(synth, i * 0.075, 0.4 - i * 0.03, i % 2 ? 1.35 : 1.1)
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
