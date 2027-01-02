import { BREATH, SEEDS, SHED_STEPS } from "@/src/sim/foes/dandelord"
import { beats, breath, flap, flick, mumble, pop, squeak } from "../materials"
import { noise, tone } from "../synth"
import type { FoeVoice } from "./voice"

const seconds = (steps: number) => steps / 60

/** A vain dandelion: one very long breath in, and all its hair goes out. */
export const dandelord: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // Two notes, that go up: it is pleased with what it sees.
    if (beat % 5 !== 2) return
    const hum = { attack: 0.08, hold: 0.1, length: 0.16, loud: 0.06 }
    const wobble = { rate: 6, depth: 4 }
    tone(synth, { type: "triangle", from: 294, wobble, ...hum })
    tone(synth, { type: "triangle", from: 392, after: 0.3, wobble, ...hum })
  },
  windup(synth) {
    // A start: has nobody seen its hair?
    const start = { type: "triangle", attack: 0.01, length: 0.07 } as const
    tone(synth, { from: 440, to: 620, loud: 0.24, ...start })
    // All the air there is, up through its hollow stalk, as its hair folds.
    breath(synth, {
      from: 280,
      to: 1300,
      after: seconds(BREATH.folds),
      attack: seconds(BREATH.opens - BREATH.folds) - 0.05,
      length: 0.05,
      loud: 0.2,
    })
    // It opens like an umbrella, and holds one note: it knows how it looks.
    const opens = seconds(BREATH.opens)
    flap(synth, { pitch: 760, loud: 0.4, after: opens, length: 0.16 })
    flap(synth, { pitch: 1100, loud: 0.2, after: opens + 0.06 })
    const held = seconds(BREATH.shuts - BREATH.opens)
    for (const [i, from] of [294, 440, 587].entries()) {
      const wobble = { rate: 7, depth: 5 + i * 4 }
      const sung = { after: opens + i * 0.05, attack: 0.12, wobble }
      const length = held - 0.12 - i * 0.05
      tone(synth, { type: "triangle", from, length, loud: 0.17, ...sung })
    }
    // Its cheeks are full, and its eyes go shut. Now.
    const shuts = { after: seconds(BREATH.shuts), attack: 0.03 }
    squeak(synth, { from: 660, to: 990, length: 0.15, loud: 0.34, ...shuts })
  },
  strike(synth) {
    pop(synth, { pitch: 210, loud: 0.34 })
    noise(synth, {
      from: 1900,
      to: 500,
      attack: 0.01,
      length: 0.3,
      loud: 0.42,
    })
    for (const after of beats(7, 0.3))
      flick(synth, { pitch: 2300, loud: 0.09, after })
  },
  rest(synth, { attack }) {
    if (attack === "blown") return
    mumble(synth, { pitch: 230, syllables: 2, loud: 0.1, after: 0.2 })
    // And there its hair comes again, a tuft at a time.
    const from = seconds(SHED_STEPS - 40)
    for (let i = 0; i < SEEDS; i += 1)
      pop(synth, { pitch: 330 + i * 45, loud: 0.07, after: from + i * 0.075 })
  },
  hit(synth) {
    noise(synth, { from: 1200, to: 700, q: 0.6, length: 0.1, loud: 0.3 })
    tone(synth, { from: 330, to: 250, length: 0.1, loud: 0.24 })
  },
  fell(synth) {
    const sigh = { after: 0.06, attack: 0.05, length: 0.4, loud: 0.14 }
    tone(synth, { from: 440, to: 196, wobble: { rate: 5, depth: 12 }, ...sigh })
  },
  antics: {
    puffs(synth) {
      breath(synth, {
        from: 1200,
        to: 700,
        attack: 0.02,
        length: 0.12,
        loud: 0.26,
      })
    },
    /** Bald! */
    blown(synth) {
      noise(synth, {
        from: 800,
        to: 2300,
        attack: 0.03,
        length: 0.18,
        loud: 0.36,
      })
      pop(synth, { pitch: 300, loud: 0.24, after: 0.06 })
      const gasp = { after: 0.16, attack: 0.09, length: 0.16, loud: 0.2 }
      tone(synth, { type: "triangle", from: 392, to: 784, ...gasp })
      breath(synth, { from: 700, to: 1700, ...gasp })
    },
  },
}
