import { bar, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** The notes that wind down while it is dizzy. */
const DIZZY = [784, 698, 587, 523, 440]

/** The bob of a great clock: it snores, is wound up, and swings there and back. */
export const moonbob: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // In, and then out. A room is long, so this has to stay in the background.
    if (beat % 4 !== 1) return
    const snore = { type: "sawtooth", cutoff: 380 } as const
    const wobble = { rate: 21, depth: 9 }
    const breath = { attack: 0.3, length: 0.3, loud: 0.07, wobble }
    tone(synth, { ...snore, from: 78, to: 104, ...breath })
    const sigh = { after: 0.95, attack: 0.15, length: 0.5, loud: 0.035 }
    noise(synth, { from: 900, to: 420, ...sigh })
  },
  windup(synth) {
    // It is wound up click by click, ever harder, and then it hangs still.
    ;[0, 0.05, 0.11, 0.18, 0.26, 0.36, 0.48, 0.63].forEach((after, i) => {
      const from = i % 2 ? 620 : 500
      const click = { after, length: 0.03, loud: 0.15 + i * 0.01 }
      tone(synth, { type: "square", from, to: from * 0.7, ...click })
    })
    const spring = { attack: 0.55, hold: 0.12, length: 0.22, loud: 0.15 }
    const wobble = { rate: 13, depth: 5 }
    tone(synth, { type: "triangle", from: 147, to: 294, wobble, ...spring })
  },
  strike(synth) {
    // It is fastest in the middle of each way, and that is where it is loudest.
    const across = { attack: 0.55, length: 0.4, loud: 0.42, q: 1.1 }
    noise(synth, { from: 260, to: 620, ...across })
    tone(synth, { from: 62, to: 98, attack: 0.55, length: 0.4, loud: 0.3 })
    bar(synth, { pitch: 392, after: 1.3, length: 0.09, loud: 0.17 })
    const back = { after: 1.38, attack: 0.36, length: 0.4, loud: 0.34, q: 1.1 }
    noise(synth, { from: 260, to: 520, ...back })
  },
  rest(synth) {
    // A music box that runs down: now is the time to hit it.
    let after = 0.05
    DIZZY.forEach((from, i) => {
      const wobble = { rate: 6, depth: from * 0.022 }
      const note = { after, length: 0.34, loud: 0.15 - i * 0.014 }
      tone(synth, { from, wobble, ...note })
      after += 0.25 + i * 0.09
    })
  },
  clang(synth) {
    // Stifled, as by a hand.
    bar(synth, { pitch: vary(294, 0.03), length: 0.2, loud: 0.3 })
    noise(synth, { filter: "lowpass", from: 600, length: 0.07, loud: 0.24 })
  },
  hit(synth) {
    bar(synth, { pitch: vary(523, 0.04), length: 0.32, loud: 0.2 })
  },
  fell(synth) {
    // Its spring flies off.
    const wobble = { rate: 31, depth: 60 }
    const spring = { after: 0.05, length: 0.5, loud: 0.17, wobble }
    tone(synth, { type: "triangle", from: 330, to: 880, ...spring })
  },
}
