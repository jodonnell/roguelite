import {
  beats,
  boing,
  breath,
  flap,
  flick,
  gulp,
  jingle,
  knock,
  pop,
  thump,
} from "../materials"
import { tinkle } from "../glass"
import { pitchOf } from "../scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Something shiny, and it is the magpie's now. */
const ting = (synth: Synth, pitch: number, loud: number) => {
  bell(synth, { pitch, after: 0.05, length: 0.6, loud })
  tone(synth, { from: pitch * 2, after: 0.05, length: 0.2, loud: loud / 3 })
}

export const magpie: KnackSounds = {
  /** A blade drawn along something, and a bright tip to it: here it is open. */
  marked(synth) {
    noise(synth, { from: 1500, to: 2700, q: 2, length: 0.09, loud: 0.17 })
    const from = vary(1318, 0.02)
    const tip = { after: 0.05, length: 0.16, loud: 0.13 }
    tone(synth, { type: "triangle", from, ...tip })
  },
  /** All its feathers are drawn in. */
  flit(synth) {
    for (const [i, after] of [0, 0.035, 0.07].entries()) {
      flap(synth, { pitch: 760 + i * 300, loud: 0.42, after, length: 0.05 })
    }
  },
  stole(synth) {
    boing(synth, { from: 440, to: 660, length: 0.08, loud: 0.34, rate: 30 })
    ting(synth, pitchOf("A5"), 0.24)
    jingle(later(synth, 0.12), 3, 0.09)
  },
  /** Out of the middle of a blow: the blow is gone, and something rings in its place. */
  snatched(synth) {
    noise(synth, { from: 2600, to: 500, q: 1.4, length: 0.1, loud: 0.4 })
    thump(synth, 140, 0.4, 0.1, 0.3)
    ting(later(synth, 0.03), pitchOf("A5"), 0.26)
    ting(later(synth, 0.1), pitchOf("D6"), 0.26)
  },
  /** It tears through the air, lower and lower, with an edge that still rings. */
  "threw back"(synth) {
    flick(synth, { pitch: 1100, loud: 0.6 })
    noise(synth, { from: 2400, to: 420, q: 1.2, length: 0.2, loud: 0.42 })
    thump(synth, 130, 0.42, 0.1, 0.3)
  },
  /** It gets back what was its own, all of it at once: a blow deep down, and glass. */
  "paid back"(synth) {
    thump(synth, 52, 0.95, 0.34, 0.5)
    thump(synth, 104, 0.6, 0.12, 0.6)
    noise(synth, { from: 1500, to: 180, q: 0.8, length: 0.24, loud: 0.5 })
    bar(synth, { pitch: vary(294, 0.02), length: 0.6, loud: 0.3 })
    tinkle(later(synth, 0.07), 7, 0.13)
  },
  /** Nobody was there. */
  grab(synth) {
    breath(synth, {
      from: 700,
      to: 1500,
      attack: 0.05,
      length: 0.06,
      loud: 0.3,
    })
    knock(synth, { pitch: 700, loud: 0.34, after: 0.11, length: 0.03 })
  },
  plucked: (synth) => ting(synth, pitchOf("D6"), 0.2),
  threw(synth) {
    flick(synth, { pitch: 1500, loud: 0.5 })
    noise(synth, { from: 900, to: 1700, length: 0.09, loud: 0.17 })
  },
  caught(synth) {
    bar(synth, { pitch: vary(880, 0.03), length: 0.12, loud: 0.3 })
    bar(synth, {
      pitch: vary(1320, 0.03),
      after: 0.03,
      length: 0.1,
      loud: 0.17,
    })
  },
  broke: (synth) => {
    tinkle(synth, 4, 0.1)
    noise(synth, { from: 1700, length: 0.05, loud: 0.26 })
  },
  fine(synth) {
    thump(synth, 105, 0.36, 0.09, 0.4)
    ting(later(synth, 0.05), pitchOf("F5"), 0.2)
  },
  brass(synth) {
    bar(synth, { pitch: vary(784, 0.02), length: 0.5, loud: 0.24 })
  },
  flame(synth) {
    noise(synth, { from: 420, to: 1100, attack: 0.07, length: 0.3, loud: 0.42 })
    for (const after of beats(6, 0.36)) {
      flick(synth, { pitch: 1300, loud: 0.2, after: 0.08 + after })
    }
  },
  bell: (synth) =>
    bell(synth, { pitch: pitchOf("F5"), length: 1.2, loud: 0.24 }),
  ink: (synth) =>
    gulp(synth, { from: 130, to: 392, attack: 0.08, length: 0.17, loud: 0.46 }),
  splash(synth) {
    noise(synth, { from: 1100, to: 300, q: 0.8, length: 0.2, loud: 0.46 })
    thump(synth, 96, 0.34, 0.12, 0.2)
  },
  ribbon(synth) {
    boing(synth, { from: 294, to: 784, length: 0.2, loud: 0.34, rate: 23 })
    flap(synth, { pitch: 1300, loud: 0.34, after: 0.03 })
  },
  moon(synth) {
    const swell = { attack: 0.4, length: 0.5, loud: 0.3 }
    const wobble = { rate: 4, depth: 5 }
    tone(synth, { from: 147, to: 220, wobble, ...swell })
    tone(synth, { from: 294, to: 440, wobble, ...swell, loud: 0.13 })
  },
  stamp(synth) {
    thump(synth, 78, 0.62, 0.15, 0.4)
    knock(synth, { pitch: 262, loud: 0.34 })
    pop(synth, { pitch: 330, loud: 0.1, after: 0.12 })
  },
}
