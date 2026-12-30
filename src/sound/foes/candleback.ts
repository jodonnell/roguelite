import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A beetle: its flame hisses up while its wings hum. */
export const candleback: Partial<FoeVoice> = {
  windup(synth) {
    noise(synth, {
      filter: "highpass",
      from: 2600,
      to: 5200,
      attack: 0.42,
      length: 0.12,
      loud: 0.13,
    })
    const wobble = { rate: 31, depth: 26 }
    const shape = { attack: 0.4, length: 0.14, loud: 0.12, cutoff: 900 }
    tone(synth, { type: "sawtooth", from: 95, to: 230, wobble, ...shape })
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
  hit(synth) {
    const shape = { length: 0.07, loud: 0.26 }
    tone(synth, { type: "square", from: vary(760, 0.08), to: 410, ...shape })
  },
}
