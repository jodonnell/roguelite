import { tinkle } from "../glass"
import {
  beats,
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
import { pitchOf } from "../scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { Sounds } from "./sounds"

/** China that is touched. */
const clink = (synth: Synth, pitch: number, loud: number, after = 0) =>
  bar(synth, { pitch: vary(pitch, 0.06), loud, after, length: 0.14 })
/** Tea that leaves its cup. */
const slop = (synth: Synth, loud: number) => {
  gulp(synth, { from: 520, to: 240, loud })
  noise(synth, { from: vary(1500, 0.1), to: 600, length: 0.16, loud })
}
/** A feather in the air: soft, and always lower. */
const hop = (synth: Synth, from: number, to: number) => {
  flap(synth, { pitch: 900, loud: 0.3 })
  gulp(synth, { from, to, attack: 0.03, length: 0.12, loud: 0.24 })
}
const clap = (synth: Synth, count: number, seconds: number, loud: number) => {
  for (const after of beats(count, seconds, 1.6)) {
    flap(synth, { pitch: vary(1300, 0.1), loud, after, length: 0.05 })
  }
}

/** The small secrets. What is found in them sounds the same for all: see `secrets.ts`. */
export const oddments: Sounds = {
  /** There is something, though nobody sees it. */
  "shadowJar clinks"(synth) {
    clink(synth, 880, 0.4)
    clink(synth, 1318, 0.2, 0.05)
  },
  "shadowJar breaks"(synth) {
    noise(synth, { from: vary(1800, 0.1), to: 500, length: 0.2, loud: 0.4 })
    for (const after of [0.02, 0.07, 0.11, 0.19]) {
      clink(synth, 990 - after * 900, 0.26, after)
    }
    tinkle(later(synth, 0.05), 5, 0.07)
  },
  "dizzyAunt rattles": (synth) =>
    knock(synth, { pitch: 294, loud: 0.42, length: 0.06 }),
  /** Wood on a wall, and a gasp. */
  "dizzyAunt turns"(synth) {
    creak(synth, { from: 262, to: 330, loud: 0.42 })
    breath(synth, { from: 900, to: 1500, after: 0.1, loud: 0.3 })
  },
  "dizzyAunt straight"(synth) {
    creak(synth, { from: 330, to: 262, loud: 0.4 })
    knock(synth, { pitch: 330, after: 0.16, loud: 0.42 })
  },
  /** Well! */
  "dizzyAunt content"(synth) {
    const well = { syllables: 2, apart: 0.2, bends: 0.76 }
    mumble(synth, { pitch: 494, loud: 0.26, ...well })
  },
  /** From outside, wet and dull. It is to be counted. */
  "porthole knocks"(synth) {
    thump(synth, 150, 0.5, 0.11, 0.2)
    chime(synth, vary(440, 0.01), 0.16, 0.25)
  },
  "porthole taps"(synth) {
    knock(synth, { pitch: 392, loud: 0.42 })
    chime(synth, vary(587, 0.01), 0.14, 0.2)
  },
  "porthole frowns": (synth) =>
    mumble(synth, { pitch: 147, syllables: 2, loud: 0.5, cutoff: 800 }),
  "porthole opens"(synth) {
    squeak(synth, { from: 440, to: 740, attack: 0.16, loud: 0.24 })
    thump(later(synth, 0.34), 82, 0.5, 0.16, 0.3)
  },
  /** Teeth of china. */
  "shyPot begs"(synth) {
    for (const after of beats(6, 0.3)) clink(synth, 1100, 0.2, after)
  },
  "shyPot flees"(synth) {
    squeak(synth, { from: 660, to: 990, loud: 0.2 })
    for (const after of beats(5, 0.4, 1.3)) {
      knock(synth, { pitch: 520, after, loud: 0.24, length: 0.03 })
    }
  },
  /** It has peeped out, and trembles. */
  "shyPot ducks"(synth) {
    for (const after of beats(4, 0.24)) clink(synth, 990, 0.16, after)
  },
  "shyPot tiptoes": (synth) =>
    knock(synth, { pitch: 660, loud: 0.16, length: 0.03 }),
  /** The door falls shut, and a breath is let out. */
  "shyPot waves"(synth) {
    knock(synth, { pitch: 247, loud: 0.5 })
    breath(synth, { from: 900, to: 400, after: 0.14, loud: 0.3, length: 0.26 })
    clink(synth, 1318, 0.24, 0.4)
  },
  /** A stroke of chalk. */
  "heightMarks chalks": (synth) =>
    noise(synth, {
      from: vary(2200, 0.08),
      to: 3000,
      q: 5,
      attack: 0.02,
      length: 0.12,
      loud: 0.3,
    }),
  "heightMarks grown"(synth) {
    const grows = { attack: 0.02, length: 0.4, loud: 0.2 }
    tone(synth, { type: "triangle", from: vary(294, 0.02), to: 587, ...grows })
    clink(synth, 1175, 0.24, 0.3)
  },
  "hatTree sways": (synth) =>
    creak(synth, { from: 196, to: 233, loud: 0.36, length: 0.09 }),
  "hatTree hops": (synth) => hop(synth, 523, 349),
  "hatTree climbs": (synth) => hop(synth, 349, 523),
  "hatTree taken"(synth) {
    flap(synth, { pitch: 1100, loud: 0.36 })
    pop(synth, { pitch: 392, after: 0.08, loud: 0.3 })
  },
  /** A spoon on the table, as somebody has no manners. */
  "tableForTwo tuts"(synth) {
    for (const after of [0, 0.13]) clink(synth, 784, 0.32, after)
  },
  "tableForTwo sits"(synth) {
    creak(synth, { from: 175, to: 165, loud: 0.34 })
    clink(synth, 1175, 0.26, 0.2)
  },
  /** A lid is lifted, and somebody stirs. */
  "tableForTwo serves"(synth) {
    breath(synth, { from: 500, to: 1600, attack: 0.16, loud: 0.3 })
    for (const after of beats(5, 0.7)) clink(synth, 932, 0.18, 0.2 + after)
  },
  "frontRow yawns": (synth) =>
    mumble(synth, {
      pitch: 262,
      syllables: 1,
      apart: 0.7,
      bends: 0.6,
      loud: 0.2,
    }),
  "frontRow claps"(synth) {
    clap(synth, 4, 0.4, 0.34)
  },
  /** On its feet, and it hoots. */
  "frontRow cheers"(synth) {
    clap(synth, 14, 1.2, 0.36)
    const hoots = { syllables: 3, apart: 0.2, bends: 1.2 }
    mumble(synth, { pitch: 392, loud: 0.24, after: 0.1, ...hoots })
    jingle(later(synth, 0.3), 5, 0.08)
  },
  "guestClock ticks"(synth) {
    flick(synth, { pitch: 1500, loud: 0.6 })
    flick(synth, { pitch: 1100, loud: 0.54, after: 0.3 })
  },
  "guestClock strikes"(synth) {
    for (const i of [0, 1, 2]) {
      const pitch = vary(pitchOf("A4"), 0.004)
      bell(synth, { pitch, after: i * 0.34, length: 1, loud: 0.26 })
    }
    knock(synth, { pitch: 330, after: 1.1, loud: 0.34 })
  },
  "fullCup takes": (synth) => clink(synth, 1047, 0.3),
  "fullCup spills": (synth) => slop(synth, 0.36),
  "fullCup empty"(synth) {
    slop(synth, 0.3)
    mumble(synth, { pitch: 220, syllables: 1, after: 0.2, loud: 0.2 })
  },
  /** A sip, and a sigh. */
  "fullCup served"(synth) {
    clink(synth, 1175, 0.3)
    breath(synth, { from: 1500, to: 2300, after: 0.16, loud: 0.22 })
    breath(synth, { from: 900, to: 420, after: 0.48, loud: 0.3, length: 0.3 })
  },
}
