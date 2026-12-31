import { bell, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A pot of ink: it comes to the boil, then coughs. */
export const sloshpot: Partial<FoeVoice> = {
  windup(synth, attack) {
    if (attack === "lead") {
      // Its quill swishes over, to where somebody is going.
      const swish = { attack: 0.08, length: 0.16, loud: 0.3, q: 2 }
      noise(synth, { from: 900, to: 2800, ...swish })
    }
    for (let i = 0; i < 8; i += 1) {
      const from = vary(170 + i * 34, 0.08)
      const shape = { after: i * 0.08, attack: 0.012, length: 0.07 }
      tone(synth, { from, to: from * 2.1, loud: 0.16 + i * 0.02, ...shape })
    }
  },
  strike(synth) {
    tone(synth, { from: 150, to: 620, length: 0.16, loud: 0.42 })
    const shape = { attack: 0.02, length: 0.2, loud: 0.26, q: 1.6 }
    noise(synth, { from: 380, to: 1500, ...shape })
  },
  antics: {
    // It bubbles in its sleep, as a pot on a small flame.
    snores(synth) {
      for (let i = 0; i < 3; i += 1) {
        const from = vary(120 + i * 18, 0.06)
        const shape = { after: i * 0.17, attack: 0.03, length: 0.1 }
        tone(synth, { from, to: from * 1.6, loud: 0.05, ...shape })
      }
    },
    // It chokes on its own ink, and its lid rattles.
    wakes(synth) {
      tone(synth, { from: 130, to: 480, length: 0.12, loud: 0.26 })
      for (let i = 0; i < 3; i += 1) {
        const rattle = { after: 0.1 + i * 0.06, length: 0.06, loud: 0.12 }
        bell(synth, { pitch: vary(980, 0.05), bent: 0.05, ...rattle })
      }
    },
  },
  hit(synth) {
    // Fired clay.
    bell(synth, {
      pitch: vary(690, 0.06),
      length: 0.16,
      loud: 0.22,
      bent: 0.06,
    })
  },
}
