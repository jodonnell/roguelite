import {
  beats,
  boing,
  breath,
  click,
  creak,
  flap,
  knock,
  squeak,
  thump,
} from "../materials"
import { pitchOf } from "../scale"
import { bar, noise, type Synth, tone } from "../synth"
import type { Sounds } from "./sounds"

/** Three beads that come to rest one against the other. */
const count = (synth: Synth, after: number, loud: number) => {
  for (const [i, note] of ["D4", "F4", "A4"].entries()) {
    knock(synth, { pitch: pitchOf(note), loud, after: after + i * 0.05 })
  }
}

/** What is as large as its hall, and set off by a blow. */
export const halls: Sounds = {
  /** The Tallboyar lets go of all that he held in, one drawer after the other. */
  "tallboy ends": (synth) =>
    creak(synth, { from: 110, to: 60, length: 0.7, loud: 0.5 }),
  "tallboy creaks": (synth) =>
    creak(synth, { from: 150, to: 185, length: 0.16, loud: 0.12 }),
  "tallboy opens"(synth) {
    knock(synth, { pitch: 262, loud: 0.4 })
    flap(synth, { pitch: 900, after: 0.03, length: 0.1, loud: 0.24 })
  },
  "countingBeads clicks": (synth) => count(synth, 0, 0.3),
  "countingBeads slides"(synth) {
    knock(synth, { pitch: 294, loud: 0.44 })
    // They rattle along a rod of brass.
    for (const after of beats(9, 0.6, 1.4)) {
      bar(synth, { pitch: 880, after, length: 0.05, loud: 0.09 })
    }
    noise(synth, { from: 500, to: 1100, attack: 0.2, length: 0.35, loud: 0.3 })
  },
  "countingBeads counts": (synth) => count(synth, 0, 0.52),
  "typeKey sinks"(synth) {
    click(synth, { pitch: 420, loud: 0.3 })
    creak(synth, { from: 165, to: 220, attack: 0.03, length: 0.06, loud: 0.3 })
  },
  "typeKey types"(synth) {
    thump(synth, 110, 0.55, 0.09, 1)
    bar(synth, { pitch: 660, after: 0.02, length: 0.12, loud: 0.12 })
  },
  "seesaw tips"(synth) {
    creak(synth, { from: 196, to: 131, attack: 0.04, length: 0.1, loud: 0.5 })
    flap(synth, { pitch: 620, loud: 0.34, after: 0.03 })
  },
  "seesaw lands"(synth) {
    thump(synth, 82, 0.6, 0.15, 0.4)
    boing(synth, { from: 147, to: 196, loud: 0.2, length: 0.22 })
  },
  /** Somebody has a hand over its mouth. */
  "chimneyPot chokes"(synth) {
    knock(synth, { pitch: 190, loud: 0.42 })
    tone(synth, { from: 130, to: 98, length: 0.16, loud: 0.4, cutoff: 500 })
  },
  "chimneyPot swells"(synth) {
    breath(synth, { from: 260, to: 620, attack: 0.38, length: 0.1, loud: 0.3 })
    tone(synth, {
      from: 98,
      to: 165,
      attack: 0.36,
      length: 0.1,
      loud: 0.2,
      cutoff: 700,
    })
  },
  "chimneyPot puffs"(synth) {
    thump(synth, 87, 0.44, 0.14, 0.5)
    noise(synth, { from: 900, to: 240, length: 0.34, loud: 0.42, q: 0.8 })
  },
  /** Two short calls, and what it had taken falls out. */
  "jackdawNest caws"(synth) {
    squeak(synth, { from: 880, to: 587, attack: 0.02, loud: 0.2, length: 0.1 })
    squeak(synth, {
      from: 784,
      to: 523,
      attack: 0.02,
      loud: 0.18,
      after: 0.16,
      length: 0.12,
    })
    knock(synth, { pitch: 1047, loud: 0.3, after: 0.08 })
  },
  /** A small ship's bell, twice. */
  "airFerry rings"(synth) {
    for (const after of [0, 0.24]) {
      tone(synth, { from: 784, to: 784, length: 0.3, loud: 0.26, after })
      tone(synth, { from: 1976, to: 1976, length: 0.12, loud: 0.1, after })
    }
  },
  "airFerry casts"(synth) {
    squeak(synth, { from: 220, to: 330, attack: 0.1, loud: 0.14, length: 0.3 })
  },
  "airFerry lands"(synth) {
    knock(synth, { pitch: 110, loud: 0.4 })
  },
  "oldVane spins"(synth) {
    squeak(synth, { from: 330, to: 660, attack: 0.05, loud: 0.16, length: 0.2 })
    for (const after of [0.1, 0.32, 0.56, 0.84]) {
      flap(synth, { pitch: 800 - after * 380, loud: 0.4, after, length: 0.16 })
    }
  },
  "oldVane sticks"(synth) {
    squeak(synth, { from: 440, to: 262, attack: 0.04, loud: 0.18 })
    knock(synth, { pitch: 165, loud: 0.42, after: 0.08 })
  },
}
