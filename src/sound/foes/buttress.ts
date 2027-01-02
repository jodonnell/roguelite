import { bar, noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A brass goat: it scrapes the floor three times with a hoof, and snorts. */
export const buttress: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.32)
    for (const after of [0, 0.19, 0.38]) {
      const scrape = { after, attack: 0.04, length: 0.09, loud: 0.44, q: 1.8 }
      noise(synth, { from: 360, to: 820, ...scrape })
      const hoof = { after, length: 0.05, loud: 0.34 }
      tone(synth, { from: 210, to: 120, ...hoof })
    }
    const wobble = { rate: 27, depth: 14 }
    const snort = { attack: 0.42, length: 0.16, loud: 0.24, cutoff: 700 }
    tone(synth, { type: "sawtooth", from: 85, to: 150, wobble, ...snort })
  },
  strike(synth) {
    const rush = { attack: 0.06, hold: 0.15, length: 0.24, loud: 0.3 }
    noise(synth, { filter: "lowpass", from: 420, to: 800, ...rush })
    for (let i = 0; i < 6; i += 1) {
      const from = vary(i % 2 ? 230 : 290, 0.05)
      const hoof = { after: i * 0.075, length: 0.045, loud: 0.2 }
      tone(synth, { type: "square", from, to: 120, cutoff: 900, ...hoof })
    }
  },
  clang(synth) {
    // As dull as it can be: this was the wrong side.
    bar(synth, { pitch: vary(415, 0.03), length: 0.26, loud: 0.34 })
    noise(synth, { from: 1500, q: 0.8, length: 0.03, loud: 0.24 })
  },
  rest(synth, { hasRammed }) {
    if (hasRammed) {
      tone(synth, { from: 130, to: 48, length: 0.25, loud: 0.5 })
      bar(synth, { pitch: 233, length: 0.4, loud: 0.3 })
    }
    // Its head rocks to and fro, like a plate that comes to rest on a table.
    let after = 0.12
    for (let i = 0; i < 9; i += 1) {
      const pitch = i % 2 ? 311 : 349
      bar(synth, { pitch, after, length: 0.1, loud: 0.12 - i * 0.008 })
      after += 0.17 - i * 0.015
    }
  },
  hit(synth) {
    bar(synth, { pitch: vary(233, 0.05), length: 0.14, loud: 0.26 })
  },
}
