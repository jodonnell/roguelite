import { tinkle } from "../glass"
import {
  beats,
  boing,
  breath,
  chime,
  creak,
  flap,
  flick,
  gulp,
  knock,
  mumble,
  pop,
  squeak,
  thump,
} from "../materials"
import { pitchOf } from "../scale"
import { playOddment } from "../secrets"
import { later, noise, type Synth, vary } from "../synth"
import type { Sounds } from "./sounds"

/** All that is found begins with the same notes, and ends with a word of its own. */
const found = (synth: Synth) => playOddment(synth, "opens")

/** A stitch that slips off its needle: soft wool, and a small tick. */
const stitch = (synth: Synth, after = 0) => {
  flap(synth, { pitch: 1500, loud: 0.24, after, length: 0.05 })
  chime(later(synth, after), vary(660, 0.12), 0.07, 0.12)
}

/** The secrets of the last three parts: see `src/sim/secrets/high/`. */
export const high: Sounds = {
  "looseThread catches"(synth) {
    boing(synth, { from: 392, to: 440, loud: 0.2, length: 0.24 })
    stitch(synth, 0.05)
  },
  "looseThread undoes"(synth) {
    for (const after of beats(3, 0.16)) stitch(synth, after)
  },
  "looseThread snaps"(synth) {
    boing(synth, { from: 660, to: 220, loud: 0.3, length: 0.26 })
    flick(synth, { pitch: 2100, loud: 0.4 })
  },
  /** Wings, that have waited behind it. */
  "looseThread found"(synth) {
    found(synth)
    for (const after of beats(9, 0.9)) {
      flap(synth, { pitch: 1100, loud: 0.2, after: 0.5 + after, length: 0.05 })
    }
  },
  "thirstyPot rattles": (synth) =>
    knock(synth, { pitch: 392, loud: 0.4, length: 0.06 }),
  /** Clay on a floor of boards. */
  "thirstyPot slides"(synth) {
    knock(synth, { pitch: 330, loud: 0.4 })
    noise(synth, {
      from: 420,
      to: 260,
      q: 1.4,
      attack: 0.03,
      length: 0.3,
      loud: 0.3,
    })
  },
  "thirstyPot drinks"(synth) {
    for (const [i, after] of beats(6, 1.2).entries()) {
      gulp(synth, { from: 196 + i * 22, to: 330 + i * 30, after, loud: 0.3 })
    }
    mumble(synth, { pitch: 294, syllables: 1, after: 1.35, loud: 0.22 })
  },
  "thirstyPot found"(synth) {
    found(synth)
    creak(synth, { from: 262, to: 392, loud: 0.24, length: 0.24 })
    pop(synth, { pitch: 494, after: 0.24, loud: 0.26 })
  },
  /** Look up! */
  "fallingStar twinkles"(synth) {
    for (const [i, note] of ["A5", "D6", "A5"].entries()) {
      chime(later(synth, i * 0.16), pitchOf(note), 0.09, 0.3)
    }
  },
  "fallingStar falls"(synth) {
    const wind = { attack: 0.3, length: 0.7, q: 2 }
    noise(synth, { from: 3400, to: 900, loud: 0.17, ...wind })
    tinkle(later(synth, 0.3), 5, 0.04)
  },
  "fallingStar found"(synth) {
    pop(synth, { pitch: 587, loud: 0.3 })
    mumble(synth, { pitch: 740, syllables: 2, bends: 1.25, loud: 0.2 })
    found(synth)
  },
  "wishStar falls"(synth) {
    noise(synth, {
      from: 3600,
      to: 700,
      q: 2,
      attack: 0.4,
      length: 0.34,
      loud: 0.26,
    })
    tinkle(synth, 4, 0.04)
  },
  "wishStar lands"(synth) {
    thump(synth, 98, 0.6, 0.24, 0.5)
    chime(synth, pitchOf("D5"), 0.2, 0.6)
    tinkle(later(synth, 0.04), 8, 0.08)
  },
  /** Hello, from very far away. */
  "farRoof waves": (synth) =>
    mumble(synth, { pitch: 523, syllables: 2, bends: 1.2, loud: 0.16 }),
  "farRoof hops": (synth) =>
    gulp(synth, { from: 392, to: 587, attack: 0.02, loud: 0.14 }),
  "farRoof found"(synth) {
    found(synth)
    const hurrah = { syllables: 3, apart: 0.16, bends: 1.3 }
    mumble(synth, { pitch: 494, loud: 0.2, after: 0.2, ...hurrah })
    flap(synth, { pitch: 800, after: 0.6, loud: 0.3 })
  },
  /** A nib is set down. */
  "signHere writes"(synth) {
    flick(synth, { pitch: 1900, loud: 0.36 })
    breath(synth, { from: 2300, to: 3000, after: 0.05, loud: 0.14 })
  },
  "signHere loops": (synth) =>
    noise(synth, {
      from: vary(2000, 0.08),
      to: 3300,
      q: 4,
      attack: 0.08,
      length: 0.18,
      loud: 0.24,
    }),
  "signHere blots"(synth) {
    gulp(synth, { from: 330, to: 147, loud: 0.34, length: 0.14 })
    mumble(synth, { pitch: 233, syllables: 2, after: 0.16, loud: 0.18 })
  },
  /** It is stamped, and a parcel comes down. */
  "signHere found"(synth) {
    thump(synth, 131, 0.5, 0.12, 0.5)
    thump(later(synth, 0.34), 87, 0.5, 0.2, 0.5)
    found(synth)
  },
  "fullStop rattles": (synth) =>
    knock(synth, { pitch: 494, loud: 0.36, length: 0.05 }),
  /** A marble that thinks much of itself. */
  "fullStop rolls"(synth) {
    pop(synth, { pitch: 330, loud: 0.34 })
    for (const after of [0.36, 0.56, 0.68, 0.76]) {
      knock(synth, { pitch: 587, after, loud: 0.34 - after * 0.24 })
    }
  },
  "fullStop bumps"(synth) {
    knock(synth, { pitch: 262, loud: 0.34 })
    mumble(synth, { pitch: 330, syllables: 1, after: 0.05, loud: 0.17 })
  },
  /** And that is that. */
  "fullStop stops"(synth) {
    squeak(synth, { from: 330, to: 262, loud: 0.16 })
    knock(synth, { pitch: 196, after: 0.1, loud: 0.46, length: 0.1 })
  },
  "fullStop found"(synth) {
    breath(synth, { from: 1900, to: 2700, attack: 0.2, loud: 0.18 })
    mumble(synth, { pitch: 294, syllables: 2, bends: 0.7, loud: 0.22 })
    found(later(synth, 0.1))
  },
}
