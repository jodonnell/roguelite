import { tinkle } from "../glass"
import {
  beats,
  boing,
  breath,
  click,
  creak,
  flap,
  knock,
  pop,
  thump,
} from "../materials"
import { bell, later, noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Thin steel and tight thread: she makes little noise, and all of it is neat. */
export const grandmother: KnackSounds = {
  /** It pings only when the tip has hit, so that a good distance is heard. */
  tip(synth) {
    bell(synth, { pitch: vary(1175, 0.02), length: 0.45, loud: 0.24 })
    noise(synth, { from: 2300, q: 2, length: 0.04, loud: 0.2 })
  },
  /** Too near: a dull push with the guard, and no ping. */
  shove(synth) {
    thump(synth, 130, 0.34, 0.09, 0.25)
    flap(synth, { pitch: 520, loud: 0.24, length: 0.05 })
  },
  /** A blow goes past her, and her blade rings softly upwards, like a question: now? */
  evade(synth) {
    breath(synth, {
      from: 1700,
      to: 620,
      attack: 0.02,
      length: 0.14,
      loud: 0.34,
    })
    flap(synth, { pitch: 1300, loud: 0.26, after: 0.05, length: 0.06 })
    bell(synth, { pitch: 660, after: 0.02, length: 0.16, loud: 0.13 })
    bell(synth, { pitch: 990, after: 0.08, length: 0.3, loud: 0.17 })
  },
  /** All of her behind one point: it goes in with a thud, and the steel sings. */
  riposte(synth) {
    thump(synth, 82, 0.9, 0.2, 0.45)
    noise(synth, { from: 1700, to: 2900, q: 2, length: 0.08, loud: 0.26 })
    bell(synth, { pitch: 880, length: 0.9, loud: 0.24 })
    bell(synth, { pitch: 1318, after: 0.05, length: 1, loud: 0.16 })
  },
  /** A spoon in a cup of tea: that did her good. */
  mend(synth) {
    bell(synth, { pitch: 784, after: 0.14, length: 0.22, loud: 0.13 })
    bell(synth, { pitch: 1046, after: 0.22, length: 0.35, loud: 0.13 })
  },
  /** The needle whistles, and the yarn runs off its ball. */
  throw(synth) {
    tone(synth, { from: 880, to: 1480, attack: 0.02, length: 0.17, loud: 0.13 })
    for (const after of beats(5, 0.17)) {
      noise(synth, { from: 700, after, length: 0.025, loud: 0.26 })
    }
  },
  /** Through cloth. */
  sew(synth) {
    pop(synth, { pitch: vary(392, 0.08), loud: 0.3 })
    noise(synth, { from: 1500, after: 0.02, length: 0.05, loud: 0.17 })
  },
  /** A string that is stretched, up to a creak: they are about to fly. */
  tug(synth) {
    boing(synth, {
      from: 196,
      to: 440,
      attack: 0.1,
      length: 0.12,
      loud: 0.42,
      rate: 31,
    })
    creak(synth, { from: 220, to: 420, attack: 0.12, length: 0.06, loud: 0.42 })
  },
  hang(synth) {
    boing(synth, { from: 294, to: 392, length: 0.26, loud: 0.34, rate: 13 })
    flap(synth, { pitch: 700, loud: 0.26 })
  },
  /** Those that were sewn together meet. Her loudest. */
  meet(synth) {
    thump(synth, 58, 0.85, 0.3, 0.45)
    noise(synth, { filter: "lowpass", from: 1100, length: 0.14, loud: 0.42 })
    tinkle(later(synth, 0.03), 7, 0.1)
  },
  /** A quick zip, and two shoes. */
  arrive(synth) {
    noise(synth, {
      from: 700,
      to: 1700,
      q: 4,
      attack: 0.05,
      length: 0.04,
      loud: 0.42,
    })
    for (const after of [0.11, 0.16]) {
      knock(synth, { pitch: 280, loud: 0.34, after, length: 0.05 })
    }
  },
  /** Straight through somebody, with a thimble on: tin, and the wool after it. */
  pierce(synth) {
    bell(synth, { pitch: vary(988, 0.02), length: 0.35, loud: 0.24 })
    noise(synth, { from: 900, to: 2400, q: 2, length: 0.1, loud: 0.34 })
    pop(synth, { pitch: 330, loud: 0.22, after: 0.03 })
  },
  /** A low string is plucked, and somebody falls over it. */
  trip(synth) {
    boing(synth, { from: 147, to: 131, length: 0.26, loud: 0.5, rate: 15 })
    for (const [i, after] of [0.12, 0.2, 0.31].entries()) {
      thump(later(synth, after), 105 - i * 15, 0.3, 0.09, 0.3)
    }
  },
  snap(synth) {
    noise(synth, { from: 1500, attack: 0.001, length: 0.04, loud: 0.42 })
    boing(synth, { from: 587, to: 196, length: 0.18, loud: 0.26, rate: 34 })
  },
  /** Two clicks of the needles: home! */
  call(synth) {
    for (const after of [0, 0.1]) {
      click(synth, { pitch: 880, loud: 0.3, after, length: 0.04 })
      bell(synth, { pitch: 1175, after, length: 0.12, loud: 0.12 })
    }
  },
  /** It purrs round and round, and is a ball again. */
  wind(synth) {
    beats(7, 0.24, 1.4).forEach((after, i) =>
      flap(synth, { pitch: 500 + i * 60, loud: 0.28, after, length: 0.025 }),
    )
    pop(synth, { pitch: 294, loud: 0.13, after: 0.26 })
  },
}
