import { bell, noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Plain sounds, until the bell gets a voice of its own. */
export const bellguard: KnackSounds = {
  duck(synth) {
    const drop = { length: 0.08, loud: 0.2 }
    tone(synth, { from: vary(300), to: 140, ...drop })
    noise(synth, { from: 900, length: 0.05, loud: 0.12 })
  },
  rise(synth) {
    tone(synth, { from: vary(180), to: 260, length: 0.07, loud: 0.1 })
  },
  ring(synth) {
    bell(synth, { pitch: 587, length: 1.5, loud: 0.5, bent: 0.01 })
    bell(synth, { pitch: 880, length: 1, loud: 0.24 })
  },
  caught(synth) {
    tone(synth, { from: 2350, length: 0.05, loud: 0.12 })
  },
  knocked(synth) {
    bell(synth, { pitch: 196, length: 0.3, loud: 0.42, bent: 0.09 })
    noise(synth, { from: 500, length: 0.09, loud: 0.3 })
  },
  bowled(synth) {
    bell(synth, { pitch: 262, length: 0.35, loud: 0.36, bent: 0.03 })
    noise(synth, { from: 700, length: 0.08, loud: 0.3 })
  },
  dong(synth) {
    bell(synth, { pitch: 147, length: 0.9, loud: 0.45 })
  },
  // Each toll in the sword is higher than the last.
  "toll 1": (synth) =>
    bell(synth, { pitch: 1175, after: 0.12, length: 0.7, loud: 0.14 }),
  "toll 2": (synth) =>
    bell(synth, { pitch: 1397, after: 0.12, length: 0.7, loud: 0.16 }),
  "toll 3": (synth) =>
    bell(synth, { pitch: 1760, after: 0.12, length: 0.9, loud: 0.18 }),
  "mighty 1": (synth) => bell(synth, { pitch: 440, length: 0.8, loud: 0.42 }),
  "mighty 2": (synth) => bell(synth, { pitch: 349, length: 1.3, loud: 0.5 }),
  "mighty 3"(synth) {
    bell(synth, { pitch: 147, length: 2.6, loud: 0.6 })
    bell(synth, { pitch: 294, length: 2, loud: 0.36 })
  },
  rammed(synth) {
    bell(synth, { pitch: vary(233), length: 0.3, loud: 0.3, bent: 0.04 })
    noise(synth, { from: 480, length: 0.09, loud: 0.28 })
  },
  crushed(synth) {
    bell(synth, { pitch: 165, length: 0.6, loud: 0.42, bent: 0.05 })
    noise(synth, { from: 320, length: 0.2, loud: 0.42 })
  },
  broke(synth) {
    bell(synth, { pitch: 392, length: 1.1, loud: 0.48 })
    noise(synth, { from: 1500, length: 0.16, loud: 0.34 })
  },
  parried(synth) {
    bell(synth, { pitch: vary(1319), length: 0.25, loud: 0.18 })
  },
  // The more light goes into it, the lower and longer it tolls.
  "tolled 1": (synth) => bell(synth, { pitch: 330, length: 1.2, loud: 0.46 }),
  "tolled 2": (synth) => bell(synth, { pitch: 247, length: 1.8, loud: 0.52 }),
  "tolled 3"(synth) {
    bell(synth, { pitch: 165, length: 2.8, loud: 0.58 })
    bell(synth, { pitch: 330, length: 2, loud: 0.32 })
  },
  faded(synth) {
    tone(synth, { from: 520, to: 340, length: 0.16, loud: 0.08 })
  },
}
