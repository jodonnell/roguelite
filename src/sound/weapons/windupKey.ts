import { bar, noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** The teeth of a ratchet, so many of them, higher the tighter it is. */
const ratchet = (synth: Synth, count: number, force: number, loud = 0.3) => {
  for (let i = 0; i < count; i += 1) {
    const after = i * 0.034
    const pitch = 520 * (1 + force * 1.1) * (1 + i * 0.05)
    noise(synth, { from: 2600, q: 2, after, length: 0.014, loud })
    const tick = { after, attack: 0.001, length: 0.026, loud: loud * 0.7 }
    tone(synth, { type: "triangle", from: pitch, ...tick })
  }
}

/** Tin and a spring: every turn is a tone higher, and then all of it runs down. */
export const windupKey: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.04)
    const rush = { after, attack: 0.04, length: 0.1 }
    noise(synth, { from: vary(1000, 0.1), to: 1700, loud: 0.5, ...rush })
  },
  hit(synth) {
    bar(synth, { pitch: vary(587, 0.04), length: 0.16, loud: 0.4 })
    const thud = { from: vary(230), to: 120, length: 0.07, loud: 0.4 }
    tone(synth, thud)
  },
  taken(synth) {
    ratchet(synth, 5, 0.2, 0.2)
    bar(synth, { pitch: 784, after: 0.2, length: 0.4, loud: 0.16 })
  },
  crafts: {
    sticks: (synth) => ratchet(synth, 2, 0),
    winds: (synth, force) => ratchet(synth, 3, force),
    tight(synth) {
      ratchet(synth, 5, 1)
      bar(synth, { pitch: 1175, after: 0.16, length: 0.35, loud: 0.2 })
    },
    lets(synth, force) {
      // The pawl lets go, and then it buzzes, lower and lower.
      noise(synth, { from: 2200, q: 1.5, length: 0.05, loud: 0.5 })
      const long = 0.24 + force * 0.36
      const whir = { type: "sawtooth", cutoff: 1500, attack: 0.02 } as const
      const wobble = { rate: 38, depth: 60 }
      const from = 420 + force * 260
      tone(synth, { ...whir, from, to: 150, wobble, length: long, loud: 0.2 })
    },
    bump(synth, force) {
      bar(synth, { pitch: vary(330, 0.08), length: 0.2, loud: 0.4 })
      tone(synth, { from: 170, to: 60, length: 0.14, loud: 0.4 + force * 0.2 })
    },
    bonk(synth, force) {
      tone(synth, { from: 190, to: 62, length: 0.18, loud: 0.4 + force * 0.2 })
      // What is left of the spring.
      const boing = { type: "triangle", after: 0.03, attack: 0.01 } as const
      const wobble = { rate: 21, depth: 70 }
      const fades = { length: 0.3, loud: 0.2 + force * 0.08 }
      tone(synth, { ...boing, from: 300, to: 210, wobble, ...fades })
    },
  },
}
