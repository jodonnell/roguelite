import { WINDUP } from "@/src/sim/foes/yolkel"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  boing,
  breath,
  click,
  creak,
  flick,
  knock,
  pop,
  squeak,
} from "../materials"
import { bar, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** When a step of its wind-up is, in seconds. */
const at = (step: number) => step / STEPS_PER_SECOND

/** An egg in china: a small brave voice, and a cup that rings. */
export const yolkel: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 3 !== 1) return
    for (const after of [0, 0.17]) {
      bar(synth, { pitch: vary(1180, 0.02), after, length: 0.05, loud: 0.06 })
    }
  },
  windup(synth) {
    // "Oh!", and its shell rattles.
    squeak(synth, { from: 620, to: 930, attack: 0.03, loud: 0.3 })
    click(synth, { pitch: 1300, loud: 0.1 })
    // It sinks back into it.
    creak(synth, {
      from: 330,
      to: 170,
      after: at(WINDUP.gathers),
      attack: 0.12,
      length: 0.08,
      loud: 0.3,
    })
    // The shell cracks open, and up it goes, with a voice that gets louder and braver.
    flick(synth, { pitch: 2900, after: at(WINDUP.opens), loud: 0.34 })
    pop(synth, { pitch: 300, after: at(WINDUP.opens), loud: 0.3 })
    tone(synth, {
      type: "triangle",
      from: 392,
      to: 880,
      after: at(WINDUP.opens),
      attack: at(WINDUP.snaps - WINDUP.opens) - 0.04,
      length: 0.05,
      loud: 0.3,
      wobble: { rate: 13, depth: 22 },
      cutoff: 2600,
    })
    // The last sign: it snaps shut, as a cup on its saucer.
    bar(synth, {
      pitch: 1568,
      after: at(WINDUP.snaps),
      length: 0.14,
      loud: 0.4,
    })
    knock(synth, { pitch: 420, after: at(WINDUP.snaps), loud: 0.34 })
  },
  strike(synth) {
    boing(synth, { from: 300, to: 760, length: 0.3, loud: 0.32, rate: 24 })
    tone(synth, {
      type: "triangle",
      from: 620,
      to: 1240,
      attack: 0.05,
      length: 0.36,
      loud: 0.14,
    })
  },
  rest(synth) {
    // Its helmet comes down again after it, and then it pushes that up.
    bar(synth, { pitch: vary(1240, 0.03), after: 0.2, length: 0.1, loud: 0.16 })
    for (const after of [0.42, 0.68]) {
      breath(synth, { from: 900, to: 620, after, loud: 0.1 })
    }
    squeak(synth, { from: 520, to: 760, after: 0.86, loud: 0.14 })
  },
  hit(synth) {
    bar(synth, { pitch: vary(1050, 0.05), length: 0.12, loud: 0.3 })
    flick(synth, { pitch: 2600, loud: 0.26 })
  },
  fell(synth) {
    pop(synth, { pitch: 240, loud: 0.3, after: 0.04 })
    // Whoever has had breakfast knows this one.
    const pan = { attack: 0.2, length: 0.9, loud: 0.13 }
    noise(synth, { from: 5200, to: 3600, q: 0.7, after: 0.32, ...pan })
  },
  antics: {
    lands(synth) {
      knock(synth, { pitch: 180, loud: 0.42 })
      bar(synth, { pitch: vary(880, 0.03), length: 0.3, loud: 0.3 })
      for (const after of [0.05, 0.09, 0.15]) {
        flick(synth, { pitch: vary(3000, 0.2), loud: 0.18, after })
      }
    },
  },
}
