import { bar, later, noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

export const angler: KnackSounds = {
  // The line runs out.
  cast(synth) {
    noise(synth, { from: 900, to: 3400, length: 0.2, loud: 0.2, q: 2.5 })
    for (const after of [0.06, 0.1, 0.14, 0.18]) {
      const click = { from: vary(1900), length: 0.02, loud: 0.07 }
      tone(later(synth, after), { type: "triangle", ...click })
    }
  },
  catch(synth) {
    bar(synth, { pitch: vary(740, 0.03), length: 0.25, loud: 0.2 })
    tone(synth, { from: 260, to: 620, length: 0.18, loud: 0.2 })
  },
  throw(synth) {
    noise(synth, { from: 400, to: 1500, length: 0.22, loud: 0.3, q: 1 })
    tone(synth, { from: 220, to: 480, length: 0.16, loud: 0.16 })
  },
  // A splash, though there is no water anywhere near.
  crash(synth) {
    tone(synth, { from: 190, to: 52, length: 0.26, loud: 0.5, attack: 0.002 })
    noise(synth, { from: 1800, to: 420, length: 0.34, loud: 0.4, q: 0.7 })
    for (const after of [0.12, 0.19, 0.27]) {
      const from = vary(700, 0.2)
      const drop = { from, to: from * 1.8, length: 0.06, loud: 0.09 }
      tone(later(synth, after), drop)
    }
  },
  vault(synth) {
    bar(synth, { pitch: 560, length: 0.2, loud: 0.16 })
    tone(synth, { from: 240, to: 760, length: 0.32, loud: 0.17 })
  },
  // The rope snaps.
  slip(synth) {
    noise(synth, { from: 2800, to: 1200, length: 0.06, loud: 0.34, q: 1.2 })
    tone(synth, { from: 560, to: 180, length: 0.22, loud: 0.16 })
  },
  notYet: (synth) =>
    tone(synth, { type: "triangle", from: 200, length: 0.06, loud: 0.14 }),
}
