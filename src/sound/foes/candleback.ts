import { DROPS_AT } from "@/src/sim/foes/candleback"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, click, creak, knock, thump } from "../materials"
import { later, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const STAMPS = (DROPS_AT + 5) / STEPS_PER_SECOND

/**
 * A beetle. Its light is sucked in, its wing cases spring open, and its wings whirr higher
 * and higher. Then its front feet come down: one, two, and it goes.
 */
export const candleback: Partial<FoeVoice> = {
  windup(synth) {
    noise(synth, { from: 1500, to: 500, attack: 0.1, length: 0.05, loud: 0.07 })
    creak(synth, { from: 120, to: 210, after: 0.16, attack: 0.14, loud: 0.16 })
    click(synth, { pitch: 540, after: 0.3, loud: 0.2 })
    click(synth, { pitch: 720, after: 0.35, loud: 0.2 })
    const hiss = { after: 0.3, attack: 0.5, length: 0.07, q: 0.8 }
    noise(synth, { from: 700, to: 2300, ...hiss, loud: 0.07 })
    // Each beat of its wings is heard by itself, and each is a little higher.
    beats(9, 0.5, 1.5).forEach((at, i) => {
      const from = 165 + i * 20
      const after = 0.36 + at
      const beat = { after, attack: 0.018, length: 0.045, cutoff: 1500 }
      const loud = 0.13 + i * 0.016
      tone(synth, { type: "sawtooth", from, to: from * 1.25, ...beat, loud })
    })
    // The last sign, always as long before it goes.
    thump(later(synth, STAMPS), 96, 0.5)
    thump(later(synth, STAMPS + 0.09), 122, 0.4)
    const ring = { after: STAMPS + 0.02, length: 0.16, loud: 0.09 }
    tone(synth, { type: "triangle", from: 880, to: 1180, ...ring })
  },
  strike(synth) {
    // Its wing cases clap shut.
    knock(synth, { pitch: 330, loud: 0.4 })
    noise(synth, { from: 420, to: 900, attack: 0.05, length: 0.4, loud: 0.32 })
    // Its feet, all six of them.
    for (let i = 0; i < 8; i += 1) {
      const from = vary(420, 0.12)
      const shape = { after: i * 0.055, length: 0.035, loud: 0.16 }
      tone(synth, { type: "square", from, to: 190, cutoff: 1300, ...shape })
    }
  },
  antics: {
    // It breathes in, and whistles through its horn.
    snores(synth) {
      const breath = { attack: 0.35, length: 0.3, loud: 0.05, q: 0.7 }
      noise(synth, { from: 260, to: 420, ...breath })
      const whistle = { after: 0.75, attack: 0.1, length: 0.3, loud: 0.025 }
      tone(synth, { from: vary(620, 0.04), to: 480, ...whistle })
    },
    // All five candles are lit again, one after the other.
    wakes(synth) {
      for (let i = 0; i < 5; i += 1) {
        const lit = { after: i * 0.05, attack: 0.015, length: 0.09 }
        noise(synth, { from: 1300 + i * 260, to: 700, loud: 0.16, ...lit })
      }
    },
  },
  hit(synth) {
    const shape = { length: 0.07, loud: 0.26 }
    tone(synth, { type: "square", from: vary(760, 0.08), to: 410, ...shape })
  },
}
