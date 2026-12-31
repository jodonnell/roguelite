import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A lord of fluff: it hums to itself, and draws a breath through its nose. */
export const dandelord: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // Two notes, that go up: it is pleased with what it sees.
    if (beat % 5 !== 2) return
    const hum = { attack: 0.08, hold: 0.1, length: 0.16, loud: 0.06 }
    const wobble = { rate: 6, depth: 4 }
    tone(synth, { type: "triangle", from: 294, wobble, ...hum })
    tone(synth, { type: "triangle", from: 392, after: 0.3, wobble, ...hum })
  },
  windup(synth) {
    const breath = { attack: 0.5, length: 0.24, q: 1.6 }
    noise(synth, { from: 480, to: 2700, loud: 0.42, ...breath })
    const strain = { attack: 0.5, length: 0.22, loud: 0.11 }
    const wobble = { rate: 11, depth: 14 }
    tone(synth, { type: "triangle", from: 260, to: 640, wobble, ...strain })
  },
  strike(synth) {
    noise(synth, { from: 1700, to: 260, length: 0.42, loud: 0.42, q: 0.7 })
    tone(synth, { from: 480, to: 170, length: 0.2, loud: 0.22 })
  },
  hit(synth) {
    noise(synth, { from: vary(900, 0.1), length: 0.1, loud: 0.26, q: 0.6 })
    tone(synth, { from: vary(330), to: 250, length: 0.09, loud: 0.16 })
  },
}
