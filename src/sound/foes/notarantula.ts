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
/** Spoons, each of another note, and none of them from the same set. */
const rattle = (
  synth: Synth,
  count: number,
  seconds: number,
  loud: number,
  quicken = 1,
) => {
  for (const [i, after] of beats(count, seconds, quicken).entries()) {
    const pitch = [1175, 1568, 1319, 1760, 1397][i % 5]
    bell(synth, {
      pitch: vary(pitch, 0.03),
      after,
      length: 0.09,
      loud,
      bent: 0.04,
    })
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
  /** The drawer with the silver, shaken quicker and quicker. */
  silver(synth) {
    rattle(synth, 11, 0.68, 0.16, 1.6)
    tone(synth, { from: 620, to: 1240, attack: 0.5, length: 0.2, loud: 0.1 })
  },
  /** It doesn't say much. It means it. */
  cat(synth) {
    const growl = { attack: 0.3, length: 0.46, loud: 0.26, cutoff: 900 }
    tone(synth, { type: "sawtooth", from: 116, to: 185, ...growl })
    const hiss = { after: 0.36, attack: 0.16, length: 0.24, loud: 0.2, q: 1 }
    noise(synth, { from: 2600, to: 4200, ...hiss })
  },
  /** That is poured slowly, and sounds fuller the fuller the cup is. */
  tea(synth) {
    for (const [i, after] of beats(6, 0.62).entries()) {
      const from = 440 + i * 70
      gulp(synth, { from, to: from * 1.3, after, length: 0.1, loud: 0.2 })
    }
    bell(synth, { pitch: 1568, after: 0.66, length: 0.16, loud: 0.12 })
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
  silver(synth) {
    stamped(synth)
    rattle(synth, 5, 0.25, 0.2)
  },
  cat(synth) {
    squeak(synth, { from: 620, to: 980, length: 0.2, loud: 0.3 })
  },
  tea: (synth) => gulp(synth, { from: 520, to: 260, length: 0.14, loud: 0.3 }),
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
  writes: (synth) => scratch(synth, 9, 0.6, 0.2),
  /** Paper over paper, and wax that gives way. This is what one came for. */
  turns(synth) {
    flap(synth, { pitch: 1100, loud: 0.4, length: 0.12 })
    knock(synth, { pitch: 300, after: 0.1, loud: 0.34 })
    delighted(synth)
  },
  takes(synth) {
    flap(synth, { pitch: 900, loud: 0.36, length: 0.12 })
    bar(synth, { pitch: 330, after: 0.14, length: 0.2, loud: 0.24 })
    bar(synth, { pitch: 262, after: 0.26, length: 0.3, loud: 0.24 })
  },
  /** That wax is as hard as the law. */
  dry(synth) {
    knock(synth, { pitch: 620, loud: 0.3 })
    knock(synth, { pitch: 540, after: 0.07, loud: 0.2 })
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
  "gets silver"(synth) {
    rattle(synth, 6, 0.3, 0.16)
    delighted(synth, 0.3)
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
  sips(synth) {
    breath(synth, {
      from: 900,
      to: 1900,
      attack: 0.16,
      length: 0.08,
      loud: 0.2,
    })
    bell(synth, { pitch: 1568, after: 0.3, length: 0.2, loud: 0.14 })
  },
  serves: (synth) => delighted(synth, 0),
  sighs(synth) {
    breath(synth, { from: 760, to: 300, attack: 0.1, length: 0.4, loud: 0.24 })
  },
  cracks(synth) {
    for (const after of beats(5, 0.2)) {
      click(synth, { pitch: vary(700, 0.3), after, loud: 0.34 })
    }
    mumble(later(synth, 0.2), { pitch: 494, syllables: 3, loud: 0.26 })
  },
}

/** She reads slowly: all that she reads out lasts so much longer than it says. */
const SLOW = 1.12

/** The boss: the notary of the family, who has read out everybody's last will. */
export const notarantula: Partial<FoeVoice> = {
  windup: (synth, attack) =>
    WINDUPS[attack]?.({ ...synth, pace: SLOW * (synth.pace ?? 1) }),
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
