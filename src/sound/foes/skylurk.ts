import { beats, breath, creak, knock } from "../materials"
import { bell, noise, tone } from "../synth"
import type { FoeVoice } from "./voice"

/** A skylight: old hinges, a night that hums, and two shutters that clap. */
export const skylurk: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 6 !== 3) return
    creak(synth, { from: 210, to: 260, attack: 0.08, length: 0.1, loud: 0.1 })
  },
  windup(synth) {
    creak(synth, { from: 170, to: 420, attack: 0.3, length: 0.2, loud: 0.5 })
    // The sky comes in, higher and higher.
    const rises = { after: 0.45, attack: 1, length: 0.35 }
    breath(synth, { from: 380, to: 1900, loud: 0.3, ...rises })
    const wobble = { rate: 5, depth: 9 }
    tone(synth, { from: 262, to: 784, loud: 0.16, wobble, ...rises })
    tone(synth, { from: 393, to: 1175, loud: 0.07, wobble, ...rises })
    // The shutters rattle, as they would like to shut.
    for (const after of beats(7, 0.5, 1.4)) {
      knock(synth, { pitch: 420, loud: 0.15, after: 1.3 + after })
    }
  },
  strike(synth) {
    for (const [after, pitch] of [
      [0, 260],
      [0.035, 215],
    ] as const) {
      knock(synth, { pitch, loud: 0.6, after, length: 0.12 })
    }
    noise(synth, { from: 1300, q: 0.6, attack: 0.002, length: 0.07, loud: 0.5 })
  },
  rest(synth, { attack }) {
    creak(synth, { from: 300, to: 180, after: 0.2, length: 0.25, loud: 0.2 })
    if (attack !== "poked") return
    const wobble = { rate: 7, depth: 30 }
    const ow = { after: 0.04, attack: 0.02, length: 0.4, loud: 0.2, wobble }
    tone(synth, { type: "triangle", from: 880, to: 330, ...ow })
  },
  hit(synth) {
    knock(synth, { pitch: 330, loud: 0.4 })
    creak(synth, { from: 260, to: 200, attack: 0.01, length: 0.06, loud: 0.16 })
  },
  fell(synth) {
    // The moon gets away.
    const goes = { after: 0.15, attack: 0.05, length: 0.9, loud: 0.12 }
    tone(synth, {
      from: 392,
      to: 1568,
      wobble: { rate: 6, depth: 14 },
      ...goes,
    })
    bell(synth, { pitch: 1046, length: 0.7, loud: 0.12, after: 0.8 })
  },
  antics: {
    blinks(synth) {
      noise(synth, {
        from: 900,
        q: 0.8,
        attack: 0.002,
        length: 0.05,
        loud: 0.4,
      })
    },
  },
}
