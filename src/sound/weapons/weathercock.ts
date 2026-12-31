import { noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Iron that has turned in the wind for a hundred years: it squeaks. */
export const weathercock: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const squeak = { attack: 0.02, length: windupSeconds, loud: 0.26 }
    const from = vary(1250, 0.06)
    tone(synth, { type: "triangle", from, to: from * 1.3, ...squeak })
    const after = Math.max(0, windupSeconds - 0.03)
    const thrust = { after, attack: 0.03, length: 0.13, loud: 0.7, q: 2.2 }
    noise(synth, { from: 1100, to: 2300, ...thrust })
  },
  hit(synth) {
    // The beak.
    const from = vary(1760, 0.05)
    tone(synth, { from, to: from * 0.7, length: 0.045, loud: 0.62 })
    const iron = { after: 0.02, length: 0.16, loud: 0.13 }
    tone(synth, { type: "triangle", from: 988, to: 880, ...iron })
  },
  taken(synth) {
    // It crows, as well as rust lets it.
    const crow = [
      { after: 0, from: 587, to: 698, length: 0.07 },
      { after: 0.11, from: 698, to: 784, length: 0.07 },
      { after: 0.22, from: 784, to: 1047, length: 0.11 },
      { after: 0.36, from: 1047, to: 740, length: 0.34 },
    ]
    for (const note of crow) {
      const wobble = { rate: 34, depth: 26 }
      const throat = { type: "sawtooth", cutoff: 2300, attack: 0.02 } as const
      tone(synth, { ...throat, ...note, wobble, loud: 0.17 })
    }
  },
}
