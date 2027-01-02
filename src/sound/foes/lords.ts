import { TREADS } from "@/src/sim/champions/lonesole"
import { MEASURES } from "@/src/sim/champions/tapewyrm"
import type { FoeName } from "@/src/sim/foes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  beats,
  boing,
  breath,
  creak,
  flap,
  flick,
  jingle,
  knock,
  pop,
  squeak,
  thump,
} from "../materials"
import { bar, noise, tone } from "../synth"
import type { TrickVoice } from "./tricks"

/** The voices of champions that do nothing as others of their kind do. */
export const lordVoices = {
  /** Old leather gapes, high up, claps shut, and then something large is let go. */
  lonesole: {
    windup(synth) {
      const claps = TREADS.claps / STEPS_PER_SECOND
      const gapes = { attack: claps - 0.1, length: 0.08, loud: 0.42 }
      creak(synth, { from: 131, to: 262, ...gapes })
      for (const after of beats(4, claps - 0.06, 1.5)) {
        flick(synth, { pitch: 900, loud: 0.26, after })
      }
      const clap = { after: claps, length: 0.1 }
      flap(synth, { pitch: 720, loud: 0.5, ...clap })
      knock(synth, { pitch: 260, loud: 0.42, ...clap })
      const pulled = { after: claps + 0.04, attack: 0.1, length: 0.1 }
      tone(synth, { from: 330, to: 587, loud: 0.17, ...pulled })
    },
    strike: (synth) => flap(synth, { pitch: 480, loud: 0.42, length: 0.14 }),
  },
  /** Its feet squeak on the spot, faster and faster, and then it ducks. */
  slipsmith: {
    windup(synth) {
      for (const [i, after] of beats(9, 0.74, 0.7).entries()) {
        const [from, to] = i % 2 ? [660, 500] : [500, 660]
        squeak(synth, { from, to, after, length: 0.05, loud: 0.24 + i * 0.015 })
      }
      const slides = { after: 0.7, attack: 0.16, length: 0.1 }
      tone(synth, { from: 196, to: 523, loud: 0.24, ...slides })
    },
    strike(synth) {
      jingle(synth, 3, 0.17)
      const slide = { attack: 0.04, length: 0.34, loud: 0.34 }
      noise(synth, { from: 420, to: 1500, ...slide })
      tone(synth, { from: 300, to: 760, attack: 0.03, length: 0.3, loud: 0.2 })
    },
  },
  /** Its pin is patted, turned and swung back. */
  crumbailiff: {
    windup(synth) {
      for (const [i, after] of [0, 0.15, 0.3].entries()) {
        knock(synth, { pitch: 220 + i * 40, loud: 0.42, after })
        noise(synth, { from: 700, after, length: 0.05, loud: 0.17 })
      }
      const back = { after: 0.36, attack: 0.24, length: 0.1 }
      creak(synth, { from: 175, to: 98, loud: 0.42, ...back })
    },
    strike(synth) {
      thump(synth, 82, 0.5, 0.2, 0.3)
      for (const after of beats(9, 0.8, 0.8)) {
        knock(synth, { pitch: 150, loud: 0.2, after: 0.05 + after })
      }
    },
  },
  /** A tape comes off its drum, click by click, and is held taut. */
  tapewyrm: {
    windup(synth) {
      for (const [i, after] of beats(11, 0.52, 1.6).entries()) {
        bar(synth, { pitch: 392 + i * 30, after, length: 0.04, loud: 0.26 })
      }
      const wobble = { rate: 30, depth: 24 }
      const hums = { after: 0.44, attack: 0.18, length: 0.12, loud: 0.26 }
      tone(synth, { type: "triangle", from: 392, to: 587, wobble, ...hums })
      // Its shears fly open: that is the last sign.
      const opens = MEASURES.tells / STEPS_PER_SECOND
      flick(synth, { pitch: 2100, loud: 0.34, after: opens })
      flick(synth, { pitch: 2800, loud: 0.34, after: opens + 0.05 })
    },
    strike(synth) {
      const runs = { attack: 0.01, length: 0.26, loud: 0.42 }
      noise(synth, { from: 900, to: 3000, q: 3, ...runs })
      boing(synth, { from: 440, to: 220, after: 0.24, length: 0.2, loud: 0.3 })
    },
  },
  /** A hand goes through a basket of pips, and somebody draws a breath of delight. */
  dandelord: {
    windup(synth) {
      for (const [i, after] of beats(8, 0.42, 0.8).entries()) {
        pop(synth, { pitch: 330 + (i % 3) * 90, loud: 0.26, after })
      }
      const sighs = { after: 0.3, attack: 0.34, length: 0.12 }
      breath(synth, { from: 500, to: 1300, loud: 0.34, ...sighs })
      tone(synth, { from: 294, to: 494, loud: 0.17, ...sighs })
    },
    strike(synth) {
      for (const [i, after] of beats(5, 0.62).entries()) {
        pop(synth, { pitch: 520 - i * 40, loud: 0.34, after })
      }
    },
  },
} satisfies Partial<Record<FoeName, TrickVoice>>
