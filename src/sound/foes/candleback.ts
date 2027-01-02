import { beats } from "../materials"
import { noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A beetle: its flame hisses up while its wings hum. */
export const candleback: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.44)
    const hiss = { attack: 0.42, length: 0.12, q: 0.8 }
    noise(synth, { from: 900, to: 1900, ...hiss, loud: 0.06 })
    // Each beat of its wings is heard by itself, and each is a little higher.
    beats(7, 0.52, 1.4).forEach((after, i) => {
      const from = 185 + i * 22
      const beat = { after, attack: 0.018, length: 0.05, cutoff: 1500 }
      const loud = 0.17 + i * 0.02
      tone(synth, { type: "sawtooth", from, to: from * 1.25, ...beat, loud })
    })
  },
  strike(synth) {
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
