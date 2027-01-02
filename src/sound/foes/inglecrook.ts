import { beats, breath, click, creak, gulp, knock, thump } from "../materials"
import { bar, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** An old iron stove: it simmers, its door creaks open, and then it breathes in. */
export const inglecrook: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 4 !== 2) return
    for (const after of beats(3, 0.3)) {
      gulp(synth, { from: 150, to: 260, after, loud: 0.07 })
    }
  },
  windup(synth) {
    // A hinge that wants oil, and a lid that rattles faster and faster.
    creak(synth, { from: 130, to: 330, attack: 0.5, length: 0.24, loud: 0.5 })
    for (const after of beats(9, 0.7, 1.6)) {
      click(synth, { pitch: vary(720, 0.08), loud: 0.15, after })
    }
    breath(synth, { from: 240, to: 520, attack: 0.6, length: 0.16, loud: 0.3 })
  },
  strike(synth) {
    // One long breath in, with a hum of the pipe in it.
    noise(synth, {
      from: 300,
      to: 1250,
      q: 1.5,
      attack: 0.35,
      length: 1.5,
      loud: 0.4,
    })
    const wobble = { rate: 7, depth: 7 }
    tone(synth, {
      type: "triangle",
      from: 98,
      to: 147,
      attack: 0.3,
      length: 1.5,
      loud: 0.24,
      wobble,
    })
  },
  rest(synth) {
    knock(synth, { pitch: 210, loud: 0.3 })
    breath(synth, { from: 700, to: 260, after: 0.1, length: 0.35, loud: 0.2 })
  },
  hit(synth) {
    bar(synth, { pitch: vary(196, 0.04), length: 0.22, loud: 0.42 })
    noise(synth, { from: 1100, q: 0.8, length: 0.04, loud: 0.24 })
  },
  fell(synth) {
    thump(synth, 62, 0.4, 0.25)
    // Its pipe comes down in pieces, and then a last sigh.
    for (const [i, after] of [0.16, 0.3, 0.39].entries()) {
      bar(synth, { pitch: 294 - i * 40, after, length: 0.16, loud: 0.2 })
    }
    breath(synth, { from: 620, to: 180, after: 0.34, length: 0.4, loud: 0.2 })
  },
  antics: {
    slammed(synth) {
      thump(synth, 92, 0.6, 0.18)
      bar(synth, { pitch: 247, length: 0.5, loud: 0.42 })
      for (const after of [0.42, 0.75, 1.1]) {
        noise(synth, { from: 520, to: 260, after, length: 0.13, loud: 0.24 })
      }
    },
    choked(synth) {
      gulp(synth, { from: 190, to: 620, length: 0.12, loud: 0.42 })
      for (const after of [0.3, 0.5, 0.82]) {
        noise(synth, { from: 640, to: 240, after, length: 0.12, loud: 0.3 })
        tone(synth, { from: 140, to: 90, after, length: 0.1, loud: 0.2 })
      }
    },
  },
}
