import { beats, boing, creak, flick, mumble, squeak, thump } from "../materials"
import { bar, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A lightning rod with a high opinion of itself, and a sky that heard it. */
export const rodomontade: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // It tells how high it is, once more.
    if (beat % 5 !== 1) return
    mumble(synth, { pitch: 262, syllables: 4, loud: 0.07 })
  },
  windup(synth) {
    // It slides into itself, piece by piece.
    for (const [i, after] of [0, 0.07, 0.14].entries()) {
      squeak(synth, {
        from: 720 - i * 130,
        to: 460 - i * 110,
        after,
        loud: 0.2,
      })
      bar(synth, { pitch: 392 - i * 60, after, length: 0.05, loud: 0.16 })
    }
    // And over it the air begins to crackle, faster and faster.
    const hum = { after: 0.25, attack: 0.85, length: 0.12, loud: 0.24 }
    const wobble = { rate: 24, depth: 12 }
    tone(synth, {
      type: "sawtooth",
      from: 98,
      to: 294,
      cutoff: 1300,
      wobble,
      ...hum,
    })
    for (const [i, after] of beats(13, 0.95, 1.9).entries()) {
      const loud = 0.12 + i * 0.014
      flick(synth, { pitch: 2400, loud, after: after + 0.25 })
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
      for (const after of [0.2, 0.55, 0.95]) {
        creak(synth, { from: 330, to: 230, after, loud: 0.16 })
      }
      return
    }
    // Who, it? It never ducked.
    boing(synth, { from: 220, to: 440, loud: 0.16, length: 0.16 })
    mumble(synth, { pitch: 294, syllables: 3, loud: 0.1, after: 0.25 })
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
