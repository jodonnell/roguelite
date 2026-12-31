import { bar, later, noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

export const angler: KnackSounds = {
  // Something is whisked off its feet.
  scoop(synth) {
    noise(synth, { from: 500, to: 1700, length: 0.16, loud: 0.26, q: 1.2 })
    tone(synth, { from: 240, to: 660, length: 0.18, loud: 0.22 })
    bar(later(synth, 0.1), { pitch: vary(420, 0.03), length: 0.2, loud: 0.2 })
  },
  // The float falls into the water.
  cast(synth) {
    tone(synth, { from: 420, to: 900, length: 0.07, loud: 0.12 })
    noise(synth, { from: 1500, to: 900, length: 0.12, loud: 0.1, q: 0.8 })
  },
  // Up it comes, and it drips.
  bite(synth) {
    noise(synth, { from: 500, to: 2600, length: 0.24, loud: 0.3, q: 0.8 })
    tone(synth, { from: 200, to: 720, length: 0.2, loud: 0.24 })
    for (const after of [0.16, 0.23, 0.31]) {
      const from = vary(800, 0.2)
      const drop = { from, to: from * 1.8, length: 0.05, loud: 0.08 }
      tone(later(synth, after), drop)
    }
  },
  throw(synth) {
    noise(synth, { from: 400, to: 1500, length: 0.22, loud: 0.3, q: 1 })
    tone(synth, { from: 220, to: 480, length: 0.16, loud: 0.16 })
  },
  hop: (synth) =>
    tone(synth, { from: 180, to: 420, length: 0.1, loud: 0.2, attack: 0.002 }),
  // A splash, though there is no water anywhere near.
  crash(synth) {
    tone(synth, { from: 190, to: 52, length: 0.26, loud: 0.5, attack: 0.002 })
    noise(synth, { from: 1800, to: 420, length: 0.34, loud: 0.4, q: 0.7 })
  },
  // It has had enough, and hops off.
  slip(synth) {
    tone(synth, { from: 620, to: 260, length: 0.2, loud: 0.16 })
    noise(synth, { from: 2400, to: 1200, length: 0.06, loud: 0.2, q: 1.2 })
  },
  // All of it clatters down.
  spill(synth) {
    for (const [i, after] of [0, 0.07, 0.15].entries()) {
      const pitch = vary(520 - i * 90, 0.04)
      bar(later(synth, after), { pitch, length: 0.18, loud: 0.24 })
    }
  },
  full: (synth) =>
    tone(synth, { type: "triangle", from: 200, length: 0.06, loud: 0.14 }),
}
