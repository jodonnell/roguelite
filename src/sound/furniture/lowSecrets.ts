import { PAIL_FULL } from "@/src/sim/furniture/leak"
import {
  beats,
  boing,
  breath,
  chime,
  creak,
  flap,
  flick,
  gulp,
  jingle,
  knock,
  mumble,
  pop,
  squeak,
  thump,
} from "../materials"
import { rising } from "../scale"
import { bar, later, noise, type Synth, vary } from "../synth"
import type { Sounds } from "./sounds"

const ring = (synth: Synth, pitch: number, loud: number, after = 0) =>
  bar(synth, { pitch: vary(pitch, 0.02), loud, after, length: 0.2 })
const scratch = (synth: Synth, loud: number) => {
  for (const after of beats(4, 0.24, 1.2))
    flick(synth, { pitch: 2400, loud, after })
}
const wings = (synth: Synth, count: number, seconds: number) => {
  for (const after of beats(count, seconds, 1.4))
    flap(synth, { pitch: vary(1200, 0.1), loud: 0.32, after })
}

/** The secrets of the two lowest parts. That one is found sounds the same for all. */
export const lowSecrets: Sounds = {
  "leak plips": (synth) => gulp(synth, { from: 520, to: 880, loud: 0.2 }),
  // The fuller it is, the higher it sings.
  ...Object.fromEntries(
    Array.from({ length: PAIL_FULL }, (_, i) => [
      `leak plings${i + 1}`,
      (synth: Synth) => {
        gulp(synth, { from: 520, to: 880, loud: 0.16 })
        chime(synth, rising(i), 0.2 + i * 0.015, 0.5)
      },
    ]),
  ),
  /** Up, and up once more. */
  "leak leaps"(synth) {
    mumble(synth, { pitch: 147, syllables: 1, loud: 0.4, cutoff: 900 })
    boing(synth, { from: 220, to: 440, loud: 0.26, after: 0.05 })
    boing(synth, { from: 330, to: 660, loud: 0.26, after: 0.37 })
  },
  "boot hops"(synth) {
    thump(synth, 130, 0.4, 0.12, 0.3)
    squeak(synth, { from: 420, to: 620, loud: 0.16, after: 0.02 })
  },
  "boot thuds": (synth) => thump(synth, 98, 0.34, 0.12, 0.3),
  /** Left, right, left, right: glad to be two again. */
  "boot home"(synth) {
    for (const [i, after] of [0, 0.17, 0.34, 0.51, 0.68, 0.85].entries()) {
      thump(later(synth, after), i % 2 ? 110 : 131, 0.36, 0.1, 0.3)
      chime(later(synth, after), rising(i), 0.2, 0.4)
    }
  },
  "boot walks"(synth) {
    for (const after of beats(6, 1, 0.3))
      thump(later(synth, after), 117, 0.24, 0.08, 0.2)
  },
  "boot waits"(synth) {
    thump(synth, 131, 0.3, 0.1, 0.3)
    thump(later(synth, 0.14), 131, 0.3, 0.1, 0.3)
  },
  "pail clanks"(synth) {
    knock(synth, { pitch: 220, loud: 0.4 })
    ring(synth, 587, 0.22)
  },
  "pail splashes"(synth) {
    noise(synth, { from: 1700, to: 600, length: 0.2, loud: 0.34 })
    ring(synth, 440, 0.2, 0.05)
  },
  "supperHatch goes"(synth) {
    ring(synth, 1175, 0.3)
    ring(synth, 1175, 0.2, 0.09)
    for (const after of beats(5, 0.55, 1.5))
      creak(synth, { from: 240, to: 300, loud: 0.22, after, length: 0.06 })
  },
  "supperHatch rattles"(synth) {
    creak(synth, { from: 196, to: 220, loud: 0.34 })
    knock(synth, { pitch: 262, loud: 0.34 })
  },
  /** The rope is off, and the sack is down. */
  "supperHatch snaps"(synth) {
    pop(synth, { pitch: 520, loud: 0.4 })
    breath(synth, { from: 1800, to: 500, loud: 0.3, after: 0.04 })
    thump(later(synth, 0.24), 70, 0.6, 0.2, 0.4)
  },
  /** It pulls, and pulls. */
  "supperHatch jerks"(synth) {
    for (const after of [0, 0.17, 0.36]) {
      creak(synth, { from: 220, to: 262, loud: 0.36, after, length: 0.07 })
      ring(synth, 988, 0.2, after + 0.05)
    }
  },
  "supperHatch opens"(synth) {
    ring(synth, 1319, 0.34)
    breath(synth, { from: 500, to: 1700, attack: 0.2, loud: 0.34, after: 0.06 })
    for (const after of beats(5, 0.6)) ring(synth, 932, 0.14, 0.4 + after)
  },
  /** Somebody in the wall is flattered. */
  "sootShape fits"(synth) {
    breath(synth, { from: 400, to: 1300, attack: 0.3, loud: 0.34 })
    mumble(synth, { pitch: 196, syllables: 2, loud: 0.34, after: 0.3 })
  },
  "sootShape throws"(synth) {
    flap(synth, { pitch: 800, loud: 0.4 })
    pop(synth, { pitch: 330, after: 0.08, loud: 0.3 })
  },
  "strayPage flies"(synth) {
    squeak(synth, { from: 880, to: 1175, loud: 0.12 })
    wings(synth, 7, 0.8)
  },
  "strayPage leaves": (synth) => wings(synth, 3, 0.2),
  /** Hardly anything: she says the rest herself. */
  "testament struck": (synth) =>
    flap(synth, { pitch: 1000, loud: 0.2, length: 0.07 }),
  "tornBook mends"(synth) {
    flap(synth, { pitch: 700, loud: 0.44 })
    for (const after of beats(5, 0.8))
      flap(synth, { pitch: 1500, loud: 0.26, after: 0.18 + after })
  },
  "catBooks thuds": (synth) => knock(synth, { pitch: 175, loud: 0.42 }),
  "catBooks slides"(synth) {
    noise(synth, { from: 500, to: 900, attack: 0.05, length: 0.14, loud: 0.3 })
    knock(synth, { pitch: 208, after: 0.2, loud: 0.42 })
  },
  "catBooks purrs"(synth) {
    knock(synth, { pitch: 208, loud: 0.42 })
    for (const after of beats(22, 1))
      noise(synth, {
        from: 190,
        q: 2,
        length: 0.03,
        loud: 0.3,
        after: 0.16 + after,
      })
    mumble(synth, {
      pitch: 440,
      syllables: 1,
      bends: 1.3,
      loud: 0.26,
      after: 1.1,
    })
  },
  "catBooks leaves"(synth) {
    thump(synth, 98, 0.3, 0.1, 0.2)
    jingle(later(synth, 0.1), 3, 0.06)
  },
  "bookAhead writes": (synth) => scratch(synth, 0.34),
  "bookAhead gilds"(synth) {
    scratch(synth, 0.3)
    chime(synth, 784, 0.18, 0.4)
  },
  "bookAhead true"(synth) {
    flap(synth, { pitch: 600, loud: 0.4 })
    for (const [i, pitch] of [587, 784, 1175].entries())
      chime(later(synth, i * 0.12), pitch, 0.2, 0.8)
  },
}
