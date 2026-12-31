import { flap, gulp } from "../materials"
import { bell, tone } from "../synth"
import type { FoeVoice } from "./voice"

/** Soup on two wings: china that rattles, and what is in it. */
export const tureen: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    flap(synth, { pitch: 620, loud: 0.16 })
    if (beat % 2 === 0)
      bell(synth, { pitch: 1180, after: 0.08, length: 0.12, loud: 0.06 })
  },
  windup(synth) {
    // The bowl tips, and what pours out of it gets higher as it empties.
    const wobble = { rate: 14, depth: 40 }
    const pours = { attack: 0.85, length: 0.2, loud: 0.26, wobble }
    tone(synth, { from: 260, to: 780, ...pours })
    for (const after of [0.2, 0.42, 0.6, 0.76, 0.9]) {
      gulp(synth, { from: 300 + after * 300, to: 520, after, loud: 0.14 })
    }
  },
  strike: (synth) => gulp(synth, { from: 180, to: 360, loud: 0.4 }),
  hit: (synth) => bell(synth, { pitch: 1480, length: 0.16, loud: 0.22 }),
  fell(synth) {
    for (const [i, pitch] of [1760, 1320, 2090, 1100].entries()) {
      bell(synth, { pitch, after: i * 0.05, length: 0.3, loud: 0.16 })
    }
    gulp(synth, { from: 320, to: 140, after: 0.12, loud: 0.3 })
  },
}
