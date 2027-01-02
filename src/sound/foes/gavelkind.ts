import { beats, creak, knock, thump } from "../materials"
import { later, noise, type Synth, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A hammer that hangs in the air: it knocks for silence, and whistles as it comes down. */
export const gavelkind: Partial<FoeVoice> = {
  windup(synth) {
    beats(7, 1, 1.5).forEach((after, i) => {
      const pitch = (i % 2 ? 300 : 255) + i * 14
      knock(synth, { pitch, loud: 0.24 + i * 0.02, after, length: 0.06 })
    })
  },
  strike(synth) {
    noise(synth, { from: 1500, to: 420, length: 0.26, loud: 0.3, q: 2 })
  },
  rest(synth) {
    // Its head is in the floor, and it pulls.
    for (const after of [0.35, 0.75, 1.15]) {
      creak(synth, { from: 210, to: 290, after, length: 0.1, loud: 0.15 })
    }
  },
  hit: (synth) => knock(synth, { pitch: vary(430, 0.06), loud: 0.5 }),
  fell(synth) {
    creak(synth, { from: 260, to: 480, after: 0.05, length: 0.12, loud: 0.26 })
    for (const after of [0.25, 0.36, 0.42]) {
      knock(synth, { pitch: vary(300, 0.15), loud: 0.18, after })
    }
  },
}

/** It hits the floor, and the boards fly up. */
export const verdictFalls = (synth: Synth) => {
  knock(synth, { pitch: 190, loud: 0.5, length: 0.16 })
  thump(synth, 92, 0.5, 0.18, 0.3)
  for (const after of [0.02, 0.05, 0.1]) {
    const crack = { q: 0.7, length: 0.06, loud: 0.3 }
    noise(later(synth, after), { from: vary(1200, 0.25), to: 500, ...crack })
  }
  creak(synth, { from: 330, to: 200, after: 0.14, length: 0.16, loud: 0.2 })
}
