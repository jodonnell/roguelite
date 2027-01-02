import {
  beats,
  boing,
  click,
  creak,
  flick,
  mumble,
  pop,
  squeak,
  thump,
} from "../materials"
import { bar, later, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A lightning rod with a high opinion of itself, and a sky that heard it. */
export const rodomontade: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // It tells how high it is, once more.
    if (beat % 5 !== 1) return
    mumble(synth, { pitch: 262, syllables: 4, loud: 0.07 })
  },
  windup(synth) {
    // What was that?
    squeak(synth, { from: 520, to: 980, length: 0.07, loud: 0.2 })
    // It shuts like a telescope: one, two, three, and sits on the floor.
    for (const [i, after] of [0.24, 0.31, 0.38].entries()) {
      const from = 720 - i * 130
      squeak(synth, { from, to: from * 0.64, after, loud: 0.16 })
      bar(synth, { pitch: 440 - i * 74, after, length: 0.06, loud: 0.24 })
    }
    thump(later(synth, 0.42), 110, 0.2, 0.12)
    // That one! That one!
    for (const after of [0.56, 0.77]) {
      mumble(synth, { pitch: 440, syllables: 2, loud: 0.1, after })
    }
    // And over it the air begins to crackle, faster and faster.
    const hum = { after: 0.4, attack: 0.72, length: 0.14, loud: 0.24 }
    const wobble = { rate: 24, depth: 12 }
    tone(synth, {
      type: "sawtooth",
      from: 98,
      to: 294,
      cutoff: 1300,
      wobble,
      ...hum,
    })
    for (const [i, after] of beats(13, 0.8, 1.9).entries()) {
      const loud = 0.12 + i * 0.014
      flick(synth, { pitch: 2400, loud, after: after + 0.4 })
    }
  },
  strike(synth) {
    // It rolls away over the roofs.
    for (const [i, after] of [0.16, 0.34, 0.6].entries()) {
      const roll = { after, attack: 0.06, length: 0.34, loud: 0.3 - i * 0.08 }
      noise(synth, { filter: "lowpass", from: 300, to: 110, ...roll })
    }
  },
  rest(synth, { attack }) {
    if (attack === "struck") {
      // Its neck goes soft, and its head swings from it.
      boing(synth, { from: 392, to: 110, after: 0.1, loud: 0.2, length: 0.3 })
      for (const after of [0.5, 0.95]) {
        creak(synth, { from: 330, to: 230, after, loud: 0.14 })
      }
      // Up it goes, and down again.
      creak(synth, { from: 220, to: 370, after: 1.42, attack: 0.3, loud: 0.16 })
      thump(later(synth, 1.98), 147, 0.2, 0.14)
      return
    }
    squeak(synth, { from: 330, to: 560, after: 0.12, loud: 0.14 })
    // It is stuck. One tug, two, three, and out it pops.
    for (const [i, after] of [0.37, 0.59, 0.81].entries()) {
      const from = 230 + i * 50
      creak(synth, { from, to: from * 1.4, after, loud: 0.15 + i * 0.03 })
    }
    pop(synth, { pitch: 330, loud: 0.26, after: 1 })
    boing(synth, { from: 220, to: 587, after: 1, loud: 0.18, length: 0.2 })
    // Who, it? It never ducked.
    mumble(synth, { pitch: 294, syllables: 3, loud: 0.1, after: 1.24 })
  },
  hit(synth) {
    bar(synth, { pitch: vary(587, 0.04), length: 0.16, loud: 0.26 })
  },
  fell(synth) {
    for (const [i, after] of [0.04, 0.16, 0.28].entries()) {
      const from = 260 + i * 130
      boing(synth, { from, to: from * 1.7, after, loud: 0.2, length: 0.24 })
    }
  },
  antics: {
    /** The last sign, always as long before the lightning: its lid falls shut. */
    shuts(synth) {
      bar(synth, { pitch: 784, length: 0.16, loud: 0.34 })
      click(synth, { pitch: 392, loud: 0.3 })
    },
    strikes(synth) {
      noise(synth, { from: 3200, to: 500, length: 0.14, loud: 0.5, q: 0.5 })
      thump(synth, 82, 0.6, 0.3, 0.3)
    },
    startled(synth) {
      boing(synth, { from: 294, to: 880, loud: 0.28, length: 0.2 })
      squeak(synth, { from: 880, to: 1320, after: 0.05, loud: 0.24 })
    },
    struck(synth) {
      for (const after of beats(9, 0.5)) {
        flick(synth, { pitch: 1900, loud: 0.2, after })
      }
      const wobble = { rate: 30, depth: 60 }
      const jolt = { attack: 0.01, length: 0.45, loud: 0.2, wobble }
      tone(synth, { type: "triangle", from: 740, to: 400, ...jolt })
    },
  },
}
