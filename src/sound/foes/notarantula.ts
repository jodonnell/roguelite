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
/** She reads it out, and behind her one hears what it is. */
const WINDUPS: Sounds = {
  /** A chain runs, pipes groan, and it drips from high up. */
  bath(synth) {
    creak(synth, { from: 92, to: 148, attack: 0.5, length: 0.34, loud: 0.3 })
    for (const [i, after] of [0.06, 0.36, 0.62, 0.84].entries()) {
      const from = 380 + i * 90
      gulp(synth, { from, to: from * 2.1, after, length: 0.1, loud: 0.34 })
    }
  },
  /** Something heavy is rolled up to the line, and its fringe brushes along. */
  carpet(synth) {
    for (const [i, after] of [0, 0.24, 0.48, 0.66].entries()) {
      thump(later(synth, after), 92 + i * 16, 0.34, 0.12)
      const brush = { after, attack: 0.06, length: 0.12, loud: 0.24, q: 1.2 }
      noise(synth, { from: 420 + i * 120, to: 760 + i * 150, ...brush })
    }
  },
  /** It doesn't say much. It means it. */
  cat(synth) {
    const growl = { attack: 0.3, length: 0.46, loud: 0.26, cutoff: 900 }
    tone(synth, { type: "sawtooth", from: 116, to: 185, ...growl })
    const hiss = { after: 0.36, attack: 0.16, length: 0.24, loud: 0.2, q: 1 }
    noise(synth, { from: 2600, to: 4200, ...hiss })
  },
  /** All of it: the chain, the roll and the growl, one on top of the other. */
  all(synth) {
    WINDUPS.bath(synth)
    WINDUPS.carpet(later(synth, 0.7))
    WINDUPS.cat(later(synth, 1.4))
    tone(synth, { from: 110, to: 330, attack: 2, length: 0.4, loud: 0.16 })
  },
  /** Both nibs scrape up along each other. */
  stab(synth) {
    scratch(synth, 5, 0.5, 0.26)
    tone(synth, { from: 330, to: 880, attack: 0.6, length: 0.14, loud: 0.16 })
  },
  /** The same, and one hears that there is more of it. */
  sign(synth) {
    scratch(synth, 9, 0.6, 0.28)
    for (const after of [0.1, 0.3, 0.5]) {
      click(synth, { pitch: 1500, after, loud: 0.3 })
    }
    tone(synth, { from: 260, to: 990, attack: 0.66, length: 0.14, loud: 0.18 })
  },
  /** Her thread is wound up, creak by creak, and then it is still. */
  stamp(synth) {
    for (const [i, after] of beats(6, 0.8).entries()) {
      const from = 180 + i * 44
      creak(synth, {
        from,
        to: from * 1.3,
        after,
        attack: 0.05,
        length: 0.08,
        loud: 0.24,
      })
    }
    tone(synth, { from: 220, to: 620, attack: 0.9, length: 0.3, loud: 0.12 })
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

/** She reads slowly: all that she reads out lasts so much longer than it says. */
const SLOW: Readonly<Record<string, number>> = {
  bath: 1.5,
  carpet: 1.46,
  cat: 1.42,
}
const SLOWLY = 1.12

/** The boss: the notary of the family, who has read out everybody's last will. */
export const notarantula: Partial<FoeVoice> = {
  windup: (synth, attack) =>
    WINDUPS[attack]?.({
      ...synth,
      pace: (SLOW[attack] ?? SLOWLY) * (synth.pace ?? 1),
    }),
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
