import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/**
 * A candle that melts as it tips: the only warning that sinks, while its drops come
 * faster and faster.
 */
export const puddlewick: Partial<FoeVoice> = {
  windup(synth, attack) {
    if (attack === "round") {
      // This one boils up instead of sinking.
      const rise = { attack: 0.5, hold: 0.06, length: 0.14, loud: 0.22 }
      const wobble = { rate: 9, depth: 16 }
      tone(synth, { type: "triangle", from: 140, to: 420, wobble, ...rise })
      for (let i = 0; i < 9; i += 1) {
        const bubble = { after: i * 0.075, length: 0.04, loud: 0.12 + i * 0.01 }
        tone(synth, { from: vary(300 + i * 50, 0.08), to: 900, ...bubble })
      }
      return
    }
    const wobble = { rate: 5.5, depth: 11 }
    const sag = { attack: 0.12, hold: 0.36, length: 0.18, loud: 0.2 }
    tone(synth, { type: "triangle", from: 350, to: 135, wobble, ...sag })
    ;[0.06, 0.27, 0.43, 0.55, 0.64].forEach((after, i) => {
      const from = vary(640, 0.06)
      const drop = { after, length: 0.04, loud: 0.13 + i * 0.012 }
      tone(synth, { from, to: from * 1.7, ...drop })
    })
  },
  strike(synth) {
    tone(synth, { from: 190, to: 66, length: 0.2, loud: 0.34 })
    noise(synth, { filter: "lowpass", from: 800, length: 0.16, loud: 0.26 })
  },
  hit(synth) {
    // Soft and dull.
    const wax = { length: 0.1, loud: 0.24 }
    tone(synth, { from: vary(195), to: 105, ...wax })
    noise(synth, { from: 620, ...wax })
  },
}
