import {
  beats,
  breath,
  click,
  creak,
  flap,
  gulp,
  knock,
  mumble,
  squeak,
  thump,
} from "../materials"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

type Sounds = Readonly<Record<string, (synth: Synth) => void>>

const scratch = (
  synth: Synth,
  count: number,
  seconds: number,
  loud: number,
) => {
  for (const after of beats(count, seconds)) {
    const from = vary(2100, 0.2)
    const stroke = { after, attack: 0.02, length: vary(0.05, 0.3), loud, q: 3 }
    noise(synth, { from, to: from * 1.35, ...stroke })
  }
}
/** So many of her pens are put down anew, as she draws herself together. */
const steps = (synth: Synth, count: number, seconds: number, after = 0) => {
  for (const at of beats(count, seconds)) {
    click(synth, { pitch: vary(820, 0.2), after: after + at, loud: 0.22 })
  }
}
/** She has an idea. So every attack of hers begins. */
const starts = (synth: Synth) => {
  squeak(synth, { from: 520, to: 860, length: 0.07, loud: 0.2 })
  steps(synth, 3, 0.1, 0.06)
}
/** One pull at her thread, as heavy as what hangs on it. */
const pull = (synth: Synth, after: number, from: number, loud = 0.3) => {
  const shape = { after, attack: 0.16, length: 0.1, loud }
  creak(synth, { from, to: from * 1.35, ...shape })
}
/** It gets higher until she lets go, and so one hears how long there still is. */
const strains = (synth: Synth, from: number, after: number, until: number) => {
  const shape = { attack: until - after - 0.08, length: 0.08, loud: 0.14 }
  tone(synth, { from, to: from * 2.6, after, ...shape })
}

/** Each goes with what she does meanwhile, and lasts for as long. */
const WINDUPS: Sounds = {
  /** Hand over hand, and it drips from high up. Then all of her hangs on it. */
  bath(synth) {
    starts(synth)
    for (const [i, after] of [0.16, 0.46, 0.76].entries()) {
      pull(synth, after, 92 + i * 16)
      const from = 380 + i * 90
      const drop = { after: after + 0.14, length: 0.1, loud: 0.3 }
      gulp(synth, { from, to: from * 2.1, ...drop })
    }
    creak(synth, { from: 130, to: 210, after: 1, attack: 0.36, length: 0.1, loud: 0.3 }) // prettier-ignore
  },
  /** She scrapes over the floor as a bull does, and snorts. */
  carpet(synth) {
    starts(synth)
    for (const [i, after] of [0.28, 0.57, 0.85].entries()) {
      const brush = { after, attack: 0.13, length: 0.06, loud: 0.34, q: 1.4 }
      noise(synth, { from: 900 + i * 120, to: 340, ...brush })
      click(synth, { pitch: 620, after: after + 0.2, loud: 0.24 })
    }
    breath(synth, { from: 420, to: 240, after: 0.5, length: 0.14, loud: 0.3 })
    strains(synth, 120, 0.7, 1.28)
  },
  /** It growls, and then she hisses. */
  cat(synth) {
    starts(synth)
    const growl = { attack: 0.5, length: 0.3, loud: 0.26, cutoff: 900 }
    tone(synth, { type: "sawtooth", from: 104, to: 190, after: 0.1, ...growl })
    const hiss = { after: 0.66, attack: 0.44, length: 0.16, loud: 0.26, q: 1 }
    noise(synth, { from: 2300, to: 4600, ...hiss })
  },
  /** All of it, one after the other, as she goes through it. */
  all(synth) {
    starts(synth)
    for (const [i, after] of [0.16, 0.46, 0.72].entries()) {
      pull(synth, after, 92 + i * 16)
    }
    for (const after of [0.98, 1.26]) {
      const brush = { after, attack: 0.13, length: 0.06, loud: 0.34, q: 1.4 }
      noise(synth, { from: 1000, to: 340, ...brush })
    }
    const hiss = { after: 1.54, attack: 0.36, length: 0.2, loud: 0.22, q: 1 }
    noise(synth, { from: 2300, to: 4200, ...hiss })
    strains(synth, 110, 1.5, 2.9)
  },
  /** Up she goes, and ink runs down into both nibs. */
  stab(synth) {
    starts(synth)
    creak(synth, { from: 150, to: 260, after: 0.14, attack: 0.26, length: 0.1, loud: 0.26 }) // prettier-ignore
    for (const [i, after] of [0.46, 0.6, 0.72].entries()) {
      gulp(synth, { from: 300 + i * 70, to: 560 + i * 120, after, loud: 0.24 })
    }
    strains(synth, 330, 0.4, 1.08)
  },
  /** Both nibs scrape back over the floor, and further back. */
  sign(synth) {
    starts(synth)
    scratch(later(synth, 0.16), 9, 0.7, 0.28)
    creak(synth, { from: 210, to: 120, after: 0.2, attack: 0.7, length: 0.12, loud: 0.26 }) // prettier-ignore
    strains(synth, 240, 0.4, 1.18)
  },
  /** She gets down. Then up her thread, creak by creak, and there she is still. */
  stamp(synth) {
    starts(synth)
    breath(synth, { from: 300, to: 620, after: 0.14, length: 0.14, loud: 0.26 })
    flap(synth, { pitch: 760, after: 0.43, loud: 0.34 })
    for (const [i, after] of beats(4, 0.4).entries()) {
      pull(later(synth, 0.46), after, 180 + i * 50, 0.22)
    }
    strains(synth, 200, 0.95, 1.55)
  },
}

/** Her stamp, under each of them: that is how it is to be. */
const stamped = (synth: Synth) => knock(synth, { pitch: 190, loud: 0.4 })
const STRIKES: Sounds = {
  bath(synth) {
    stamped(synth)
    noise(synth, { from: 1500, to: 300, attack: 0.03, length: 0.24, loud: 0.3 })
  },
  carpet(synth) {
    stamped(synth)
    for (const after of beats(7, 0.9)) {
      thump(later(synth, after), 74, 0.24, 0.1)
      flap(synth, { pitch: 620, after: after + 0.05, loud: 0.16 })
    }
  },
  cat(synth) {
    squeak(synth, { from: 620, to: 980, length: 0.2, loud: 0.3 })
  },
  all(synth) {
    stamped(synth)
    stamped(later(synth, 0.14))
  },
  stab(synth) {
    knock(synth, { pitch: 260, loud: 0.44 })
    knock(synth, { pitch: 310, after: 0.04, loud: 0.34 })
    scratch(synth, 2, 0.1, 0.3)
  },
  sign(synth) {
    for (const after of [0, 0.57, 1.13]) {
      knock(synth, { pitch: 260, after, loud: 0.42 })
      scratch(later(synth, after), 2, 0.1, 0.3)
    }
  },
  stamp: (synth) =>
    noise(synth, { from: 900, to: 200, attack: 0.05, length: 0.2, loud: 0.3 }),
}

/** Two notes up, that she hasn't had any use for so far. */
const delighted = (synth: Synth, after = 0.14) => {
  for (const [i, pitch] of [587, 784, 988].entries()) {
    const at = after + i * 0.1
    bar(synth, { pitch, after: at, length: 0.24, loud: 0.24 })
  }
}

const ANTICS: Sounds = {
  /** The pens in her wig stand up: so long before each blow, whichever it is. */
  "pricks up"(synth) {
    click(synth, { pitch: 1900, loud: 0.42 })
    click(synth, { pitch: 2300, after: 0.05, loud: 0.42 })
    bar(synth, { pitch: 1568, after: 0.05, length: 0.14, loud: 0.3 })
  },
  /** All four pairs of spectacles, one after the other. */
  "looks up"(synth) {
    for (const [i, after] of [0, 0.09, 0.18, 0.27].entries()) {
      click(synth, { pitch: 1400 + i * 260, after, loud: 0.34 })
    }
    mumble(later(synth, 0.34), { pitch: 440, syllables: 4, loud: 0.24 })
  },
  /** Paper over paper, and wax that gives way. This is what one came for. */
  turns(synth) {
    flap(synth, { pitch: 1100, loud: 0.4, length: 0.12 })
    knock(synth, { pitch: 300, after: 0.1, loud: 0.34 })
    delighted(synth)
  },
  returned(synth) {
    thump(synth, 150, 0.5)
    noise(synth, { from: 500, to: 1500, attack: 0.03, length: 0.2, loud: 0.3 })
  },
  bumped(synth) {
    thump(synth, 110, 0.56)
    squeak(synth, { from: 700, to: 420, after: 0.08, length: 0.2, loud: 0.28 })
  },
  "gets bath"(synth) {
    bell(synth, { pitch: 262, length: 0.7, loud: 0.3, bent: 0.03 })
    delighted(synth, 0.3)
  },
  "gets carpet"(synth) {
    flap(synth, { pitch: 420, loud: 0.5, length: 0.2 })
    delighted(synth)
  },
  /** It purrs, and she doesn't dare to move. */
  "gets cat"(synth) {
    delighted(synth, 0)
    for (const after of beats(16, 1.9)) {
      const purr = { after: 0.3 + after, attack: 0.03, length: 0.06, loud: 0.2 }
      tone(synth, { type: "sawtooth", from: 62, to: 58, ...purr, cutoff: 320 })
    }
  },
  lands(synth) {
    thump(synth, 62, 0.7, 0.3)
    bell(synth, { pitch: 220, length: 0.5, loud: 0.26, bent: 0.05 })
    noise(synth, { from: 1900, to: 500, length: 0.34, loud: 0.3, q: 0.8 })
  },
  pounces(synth) {
    flap(synth, { pitch: 480, loud: 0.3 })
    thump(synth, 130, 0.28)
  },
  /** Wax on stone, as large as she is. */
  stamps(synth) {
    thump(synth, 58, 0.72, 0.3)
    noise(synth, { from: 1100, to: 260, length: 0.26, loud: 0.3, q: 0.8 })
    gulp(synth, { from: 300, to: 140, after: 0.1, length: 0.16, loud: 0.3 })
  },
  /** Four pairs of spectacles against a wig. */
  reels(synth) {
    flap(synth, { pitch: 420, loud: 0.4, length: 0.16 })
    for (const after of [0.1, 0.17, 0.26]) {
      click(synth, { pitch: vary(1500, 0.2), after, loud: 0.3 })
    }
    mumble(later(synth, 0.3), { pitch: 420, syllables: 5, loud: 0.26 })
  },
  sighs(synth) {
    breath(synth, { from: 760, to: 300, attack: 0.1, length: 0.4, loud: 0.24 })
  },
  cracks(synth) {
    for (const after of beats(5, 0.2)) {
      click(synth, { pitch: vary(700, 0.3), after, loud: 0.34 })
    }
    mumble(later(synth, 0.2), { pitch: 494, syllables: 3, loud: 0.26 })
  },
  "ends it"(synth) {
    for (const after of beats(7, 0.26)) {
      click(synth, { pitch: vary(560, 0.3), after, loud: 0.36 })
    }
    mumble(later(synth, 0.26), { pitch: 392, syllables: 5, loud: 0.3 })
  },
}

/** The boss: the notary of the family, who has read out everybody's last will. */
export const notarantula: Partial<FoeVoice> = {
  windup: (synth, attack) => WINDUPS[attack]?.(synth),
  strike: (synth, attack) => STRIKES[attack]?.(synth),
  antics: ANTICS,
  /** Wax, and a pen in it. */
  hit(synth) {
    thump(synth, vary(210, 0.06), 0.28, 0.08)
    knock(synth, { pitch: vary(460, 0.08), loud: 0.16 })
  },
  /** She puts her pens down, one by one, and then there is all that is hers. */
  fell(synth) {
    for (const [i, after] of beats(8, 1).entries()) {
      bar(synth, { pitch: 880 - i * 70, after, length: 0.08, loud: 0.24 })
    }
    for (const [i, pitch] of [392, 494, 587, 784, 988].entries()) {
      bell(synth, { pitch, after: 1.2 + i * 0.22, length: 2, loud: 0.18 })
    }
  },
}
