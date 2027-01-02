import {
  beats,
  breath,
  creak,
  flap,
  gulp,
  jingle,
  knock,
  mumble,
  squeak,
  thump,
} from "../materials"
import {
  bar,
  bell,
  later,
  noise,
  slower,
  type Synth,
  tone,
  vary,
} from "../synth"
import type { FoeVoice } from "./voice"

type Sounds = Readonly<Record<string, (synth: Synth) => void>>

/** China on china. It is thin, and there is always one more of it. */
const clink = (synth: Synth, pitch: number, after = 0, loud = 0.2) => {
  bell(synth, { pitch: vary(pitch, 0.02), after, length: 0.16, loud, bent: 0.05 }) // prettier-ignore
  noise(synth, { from: 3200, q: 3, after, length: 0.02, loud: loud * 0.7 })
}
/** Silver: it rings for longer. */
const silver = (synth: Synth, pitch: number, after = 0, loud = 0.24) =>
  bell(synth, { pitch, after, length: 0.6, loud, bent: 0.02 })

/** Wings of silk, each beat a little faster. */
const wings = (synth: Synth, count: number, seconds: number, loud: number) => {
  for (const [i, after] of beats(count, seconds, 1.3).entries()) {
    flap(synth, { pitch: 420 + i * 40, after, length: 0.1, loud })
  }
}

/** Each of his attacks has a warning of its own, to be known by ear. */
const WINDUPS: Sounds = {
  /** Plates are spread like cards: each is a little higher. */
  china(synth) {
    for (const [i, after] of [0, 0.13, 0.26, 0.39].entries()) {
      clink(synth, 1046 + i * 190, after, 0.24)
    }
  },
  /** The dome rings once, and scrapes along the floor. */
  cloche(synth) {
    silver(synth, 587, 0, 0.34)
    const scrape = { after: 0.16, attack: 0.2, length: 0.16, loud: 0.34, q: 5 }
    noise(synth, { from: 700, to: 1500, ...scrape })
    // His shoe paws the floor, twice.
    for (const after of [0.34, 0.5]) {
      noise(synth, { from: 1500, to: 600, after, length: 0.09, loud: 0.3, q: 1.6 }) // prettier-ignore
    }
  },
  /** Up it goes, and the china on his other hand begins to slide. */
  lid(synth) {
    silver(synth, 392, 0, 0.34)
    silver(synth, 523, 0.22, 0.32)
    for (const [i, after] of [0.4, 0.5, 0.58, 0.64].entries()) {
      clink(synth, 1174 + i * 120, after, 0.18 + i * 0.03)
    }
  },
  /** Linen is wound up tight. */
  napkin(synth) {
    for (const [i, after] of [0, 0.13, 0.25, 0.36].entries()) {
      const twist = { after, attack: 0.02, length: 0.07, loud: 0.36, q: 3 }
      noise(synth, { from: 480 + i * 260, to: 860 + i * 300, ...twist })
    }
  },
  /** All of his silk goes up, is drawn around him, and rustles there. */
  above(synth) {
    flap(synth, { pitch: 420, after: 0, length: 0.16, loud: 0.46 })
    const folds = { after: 0.12, attack: 0.05, length: 0.16, loud: 0.4, q: 1 }
    noise(synth, { from: 1900, to: 380, ...folds })
    for (const [i, after] of [0.32, 0.43, 0.52, 0.59].entries()) {
      flap(synth, { pitch: 300 + i * 50, after, length: 0.06, loud: 0.24 })
    }
  },
  /** Soles that hurry to the end of the table, and a small hum: he has an idea. */
  cloth(synth) {
    for (const after of beats(8, 0.66)) {
      knock(synth, { pitch: 360, after, loud: 0.3 })
    }
    squeak(synth, { from: 494, to: 740, after: 0.1, length: 0.3, loud: 0.24 })
  },
  /** A match, and then it burns. */
  pudding(synth) {
    const strike = { attack: 0.02, length: 0.16, loud: 0.34, q: 2 }
    noise(synth, { from: 2600, to: 900, ...strike })
    const fire = { after: 0.18, attack: 0.3, length: 0.3, loud: 0.38, q: 0.8 }
    noise(synth, { from: 260, to: 700, ...fire })
    const low = { after: 0.18, attack: 0.3, length: 0.3, loud: 0.3 }
    tone(synth, { type: "sawtooth", from: 82, to: 123, cutoff: 600, ...low })
  },
  /** His tray sings higher and higher as he draws it back. */
  tray(synth) {
    silver(synth, 659, 0, 0.3)
    silver(synth, 784, 0.2, 0.3)
    silver(synth, 988, 0.4, 0.34)
    noise(synth, { from: 300, to: 1100, attack: 0.5, length: 0.2, loud: 0.3 })
  },
  /** It slops about in far too full a bowl. */
  soup(synth) {
    for (const [i, after] of [0, 0.2, 0.38, 0.54].entries()) {
      gulp(synth, { from: 130 + i * 40, to: 300 + i * 50, after, length: 0.12, loud: 0.34 }) // prettier-ignore
    }
  },
}

const serves = (synth: Synth) => {
  const whoosh = { attack: 0.04, length: 0.12, loud: 0.26, q: 1.4 }
  noise(synth, { from: 620, to: 1500, ...whoosh })
  clink(synth, 1318, 0, 0.12)
}
/** He is pleased with himself, and hums as he works. */
const hums = (synth: Synth, pitch: number) =>
  mumble(synth, { pitch, syllables: 2, loud: 0.14, cutoff: 1100 })

const STRIKES: Sounds = {
  china: (synth) => hums(synth, 220),
  cloth(synth) {
    noise(synth, { from: 420, to: 1900, attack: 0.02, length: 0.1, loud: 0.3 })
  },
  tray(synth) {
    noise(synth, { from: 500, to: 2200, attack: 0.03, length: 0.2, loud: 0.4 })
    silver(synth, 1174, 0, 0.26)
  },
  soup(synth) {
    noise(synth, { from: 900, to: 300, attack: 0.03, length: 0.3, loud: 0.34 })
  },
  cloche(synth) {
    silver(synth, 440, 0, 0.3)
    const roll = { attack: 0.05, length: 0.4, loud: 0.26, q: 3 }
    noise(synth, { from: 900, to: 420, ...roll })
  },
  /** A lid on a dish, and what a lid. */
  lid(synth) {
    thump(synth, 96, 0.6, 0.2)
    silver(synth, 330, 0, 0.44)
    noise(synth, { from: 2200, to: 700, length: 0.1, loud: 0.4, q: 0.8 })
  },
  /** It cracks like a whip. */
  napkin(synth) {
    noise(synth, { from: 3400, to: 900, length: 0.06, loud: 0.6, q: 0.8 })
    bar(synth, { pitch: 1568, length: 0.03, loud: 0.3 })
  },
  above: (synth) => wings(synth, 9, 1.1, 0.3),
  pudding(synth) {
    thump(synth, 72, 0.5, 0.3)
    breath(synth, { from: 300, to: 900, attack: 0.05, length: 0.4, loud: 0.34 })
  },
}

/** A tower of it, on the slabs. It was worth waiting for. */
const crash = (synth: Synth) => {
  thump(synth, 80, 0.6, 0.3)
  noise(synth, { from: 2600, to: 700, length: 0.4, loud: 0.5, q: 0.6 })
  for (const [i, after] of beats(13, 0.9, 0.7).entries()) {
    const pitch = [1568, 1174, 1975, 880, 1318][i % 5]
    clink(synth, pitch, after, 0.3 * (1 - i / 17))
  }
  // One of them goes round and round, as one always does.
  for (const [i, after] of beats(9, 0.8, 1.7).entries()) {
    silver(synth, 740 + i * 8, 0.8 + after, 0.1)
  }
}

const ANTICS: Sounds = {
  /** He clears his throat. */
  wakes(synth) {
    mumble(synth, { pitch: 196, syllables: 2, loud: 0.3, cutoff: 1400 })
    silver(synth, 880, 0.34, 0.22)
  },
  serves,
  /** The small bell on a dinner table: always as long before he lets go, whatever it is. */
  rings(synth) {
    for (const after of [0, 0.07]) {
      bell(synth, { pitch: 2093, after, length: 0.34, loud: 0.34, bent: 0.01 })
    }
  },
  /** Like a racket, if rackets were silver. */
  returns(synth) {
    thump(synth, 170, 0.5, 0.1)
    silver(synth, 1318, 0, 0.4)
    noise(synth, { from: 700, to: 2400, attack: 0.02, length: 0.14, loud: 0.4 })
  },
  crashes: crash,
  rises(synth) {
    jingle(synth, 4, 0.1)
    const dusts = { after: 0.1, attack: 0.02, length: 0.08, loud: 0.26, q: 2 }
    for (const at of [0, 0.14]) {
      noise(synth, { from: 900, to: 500, ...dusts, after: dusts.after + at })
    }
  },
  /** Silk tears from the top to the bottom. */
  opens(synth) {
    noise(synth, { from: 2600, to: 500, length: 0.4, loud: 0.44, q: 1.4 })
    wings(later(synth, 0.3), 5, 0.5, 0.4)
  },
  lights(synth) {
    noise(synth, { from: 300, to: 1900, attack: 0.1, length: 0.4, loud: 0.42 })
    silver(synth, 294, 0.1, 0.3)
  },
  /** He has it: the table creaks, and what is on it rattles more and more. */
  grips(synth) {
    creak(synth, { from: 150, to: 240, length: 0.34, loud: 0.36 })
    for (const [i, after] of [0.28, 0.4, 0.5, 0.58].entries()) {
      clink(synth, 1318 + i * 90, after, 0.13 + i * 0.04)
    }
  },
  pulls(synth) {
    noise(synth, { from: 500, to: 2600, attack: 0.03, length: 0.16, loud: 0.5 })
    for (const after of beats(5, 0.3)) clink(synth, 1480, 0.06 + after, 0.2)
  },
}

/** He warns for so much longer before these than they were written for. */
const LONGER: Readonly<Record<string, number>> = {
  china: 1.6,
  cloche: 1.5,
  lid: 1.45,
  napkin: 1.95,
  above: 1.6,
  cloth: 1.2,
  pudding: 1.3,
  soup: 1.42,
  tray: 1.2,
}

/** The boss: a butler who has kept dinner warm for a hundred years. */
export const butlerfly: Partial<FoeVoice> = {
  windup: (synth, attack) =>
    WINDUPS[attack]?.(slower(synth, LONGER[attack] ?? 1)),
  strike: (synth, attack) => STRIKES[attack]?.(synth),
  antics: ANTICS,
  /** Each blow goes home: cloth and bones, and the china rattles on his hand. */
  hit(synth) {
    thump(synth, 150, 0.42, 0.12)
    noise(synth, { from: 900, to: 300, length: 0.07, loud: 0.34, q: 0.8 })
    clink(synth, 1318, 0.03, 0.12)
  },
  /** One spoon, at last, against one plate. */
  fell(synth) {
    crash(synth)
    for (const [i, pitch] of [523, 659, 587, 784].entries()) {
      bell(synth, { pitch, after: 1.5 + i * 0.36, length: 1.8, loud: 0.2 })
    }
  },
}
