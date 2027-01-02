import {
  FILLS_AT,
  FULL_AT,
  SHUTS_EYES_AT,
  SPITS,
} from "@/src/sim/foes/blunderbust"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { breath, gulp, knock, pop } from "../materials"
import { bell, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const FILLS = FILLS_AT / STEPS_PER_SECOND
const FULL = FULL_AT / STEPS_PER_SECOND
const SHUTS = SHUTS_EYES_AT / STEPS_PER_SECOND
const OUT = SPITS / STEPS_PER_SECOND

/**
 * A great man about to sneeze: three gulps of air, each higher than the one before, while
 * something of glass rolls about in his mouth. Then he holds his breath, with a squeak.
 */
export const blunderbust: Partial<FoeVoice> = {
  windup(synth) {
    const each = (FULL - FILLS) / 3
    for (const i of [0, 1, 2]) {
      const after = FILLS + i * each
      const from = 420 + i * 210
      const draws = { after, attack: each * 0.7, length: each * 0.3 }
      breath(synth, { from, to: from * 1.8, loud: 0.26, ...draws })
      gulp(synth, { from: 190 + i * 60, to: 300 + i * 90, loud: 0.22, after })
      bell(synth, {
        pitch: vary(1480 + i * 240, 0.03),
        length: 0.07,
        loud: 0.09,
        after: after + each * 0.6,
      })
    }
    const holds = { after: SHUTS, attack: 0.05, length: 0.14, loud: 0.15 }
    const wobble = { rate: 15, depth: 26 }
    tone(synth, { type: "triangle", from: 620, to: 800, wobble, ...holds })
  },
  strike(synth) {
    // "Pfoo!"
    pop(synth, { pitch: 250, loud: 0.46, after: OUT })
    noise(synth, {
      from: 1300,
      to: 380,
      after: OUT,
      attack: 0.004,
      length: 0.2,
      loud: 0.34,
      q: 0.9,
    })
    bell(synth, { pitch: 1320, length: 0.14, loud: 0.1, after: OUT + 0.02 })
  },
  hit(synth) {
    knock(synth, { pitch: vary(640, 0.05), loud: 0.32, length: 0.07 })
    bell(synth, { pitch: vary(2100, 0.05), length: 0.05, loud: 0.06 })
  },
  // One more rolls about in an empty room.
  rest(synth) {
    for (const [i, after] of [0.16, 0.34, 0.47, 0.56].entries())
      bell(synth, { pitch: 1180 - i * 70, length: 0.05, loud: 0.07, after })
  },
}
