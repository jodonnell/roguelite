import { boing, click, flick, knock, pop, squeak } from "../materials"
import { bar, noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** An egg in china: a small brave voice, and a cup that rings. */
export const yolkel: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 3 !== 1) return
    for (const after of [0, 0.17]) {
      bar(synth, { pitch: vary(1180, 0.02), after, length: 0.05, loud: 0.06 })
    }
  },
  windup(quick) {
    const synth = slower(quick, 1.69)
    // It takes a run-up on the spot: "hup, hup, HUP".
    for (const [i, after] of [0, 0.13, 0.26].entries()) {
      const from = 392 + i * 110
      squeak(synth, { from, to: from * 1.35, after, loud: 0.26 + i * 0.05 })
      click(synth, { pitch: 1300, after, loud: 0.1 })
    }
  },
  strike(synth) {
    boing(synth, { from: 300, to: 760, length: 0.3, loud: 0.32, rate: 24 })
    tone(synth, {
      type: "triangle",
      from: 620,
      to: 1240,
      attack: 0.05,
      length: 0.36,
      loud: 0.14,
    })
  },
  hit(synth) {
    bar(synth, { pitch: vary(1050, 0.05), length: 0.12, loud: 0.3 })
    flick(synth, { pitch: 2600, loud: 0.26 })
  },
  fell(synth) {
    pop(synth, { pitch: 240, loud: 0.3, after: 0.04 })
    // Whoever has had breakfast knows this one.
    const pan = { attack: 0.08, length: 0.4, loud: 0.13 }
    noise(synth, { from: 5200, to: 3600, q: 0.7, after: 0.2, ...pan })
  },
  antics: {
    lands(synth) {
      knock(synth, { pitch: 180, loud: 0.42 })
      bar(synth, { pitch: vary(880, 0.03), length: 0.3, loud: 0.3 })
      for (const after of [0.05, 0.09, 0.15]) {
        flick(synth, { pitch: vary(3000, 0.2), loud: 0.18, after })
      }
    },
  },
}
