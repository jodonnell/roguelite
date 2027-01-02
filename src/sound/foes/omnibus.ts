import { beats, flick } from "../materials"
import { noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A fat book: its binding creaks twice as it squats, the second time higher. */
export const omnibus: Partial<FoeVoice> = {
  windup(quick, attack) {
    const synth = slower(quick, attack === "snap" ? 1.21 : 1.39)
    if (attack === "snap") {
      // Its cover opens on one long hinge, and it draws in air.
      const hinge = { attack: 0.36, length: 0.24, q: 12 }
      noise(synth, { from: 260, to: 700, loud: 0.5, ...hinge })
      // All of its pages run past a thumb, from the thick end to the thin one.
      beats(12, 0.58, 0.75).forEach((after, i) => {
        flick(synth, { pitch: 900 + i * 110, after, loud: 0.42 })
      })
      const wobble = { rate: 24, depth: 26 }
      const throat = { attack: 0.4, length: 0.2, loud: 0.15, cutoff: 800 }
      tone(synth, { type: "sawtooth", from: 88, to: 190, wobble, ...throat })
      return
    }
    const creaks = [
      { after: 0, from: 420, to: 720 },
      { after: 0.25, from: 560, to: 1150 },
    ]
    for (const { after, from, to } of creaks) {
      const creak = { after, attack: 0.13, length: 0.14, q: 13 }
      noise(synth, { from, to, loud: 0.85, ...creak })
      const wobble = { rate: 38, depth: from / 9 }
      const strain = { after, attack: 0.12, length: 0.13, loud: 0.13 }
      tone(synth, {
        type: "sawtooth",
        from: from / 3,
        to: to / 3,
        wobble,
        cutoff: 900,
        ...strain,
      })
    }
  },
  strike(synth, attack) {
    if (attack === "snap") {
      noise(synth, { from: 500, to: 1900, length: 0.09, loud: 0.34, q: 1 })
      const clap = { after: 0.06, length: 0.09 }
      noise(synth, { from: 1100, loud: 0.6, q: 0.7, ...clap })
      tone(synth, { from: 260, to: 70, loud: 0.46, ...clap })
      return
    }
    // The covers flap like two wings.
    for (const after of [0, 0.17]) {
      const flap = { after, attack: 0.05, length: 0.13, loud: 0.3, q: 0.9 }
      noise(synth, { from: 300, to: 750, ...flap })
    }
  },
  rest(synth, { attack }) {
    if (attack === "snap") return
    tone(synth, { from: 125, to: 44, length: 0.2, loud: 0.42 })
    noise(synth, { filter: "lowpass", from: 700, length: 0.12, loud: 0.3 })
  },
  hit(synth) {
    noise(synth, { from: vary(1000, 0.12), length: 0.13, loud: 0.3, q: 0.6 })
  },
  fell(synth) {
    // The spine cracks, and its parts flutter out one after the other.
    const crack = { type: "square", length: 0.05, loud: 0.2 } as const
    tone(synth, { from: 520, to: 160, cutoff: 1800, ...crack })
    for (let i = 0; i < 9; i += 1) {
      const from = vary(1900 - i * 90, 0.15)
      const page = { after: 0.07 + i * 0.05, length: 0.05, q: 1.4 }
      noise(synth, { from, loud: 0.17 - i * 0.011, ...page })
    }
  },
}
