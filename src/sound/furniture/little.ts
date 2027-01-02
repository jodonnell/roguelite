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
import { playOddment } from "../secrets"
import { later, type Synth } from "../synth"
import type { Sounds } from "./sounds"

/** All that is found begins with the same notes, and ends with a word of its own. */
const found = (synth: Synth) => playOddment(synth, "opens")

/** The little secrets that are in several parts: see `src/sim/secrets/little/`. */
export const little: Sounds = {
  /** Small feet under coir. */
  "lumpyMat scurries"(synth) {
    squeak(synth, { from: 660, to: 880, loud: 0.16 })
    for (const after of beats(5, 0.24))
      flick(synth, { pitch: 1300, loud: 0.3, after })
  },
  "lumpyMat found"(synth) {
    flap(synth, { pitch: 600, loud: 0.4 })
    found(synth)
  },
  "mothWick sways": (synth) => knock(synth, { pitch: 262, loud: 0.34 }),
  /** It catches, and somebody is glad. */
  "mothWick found"(synth) {
    breath(synth, { from: 500, to: 1900, attack: 0.1, loud: 0.34 })
    found(synth)
    for (const after of beats(8, 0.8))
      flap(synth, { pitch: 1200, loud: 0.2, after: 0.3 + after })
  },
  /** That is no thick wall. */
  "lostSteps knocks"(synth) {
    knock(synth, { pitch: 147, loud: 0.5, length: 0.14 })
    knock(synth, { pitch: 220, loud: 0.24, after: 0.12 })
  },
  "lostSteps found"(synth) {
    creak(synth, { from: 110, to: 147, loud: 0.4, length: 0.24 })
    found(synth)
  },
  "hungPurse jingles": (synth) => jingle(synth, 4, 0.1),
  "hungPurse found"(synth) {
    pop(synth, { pitch: 660, loud: 0.36 })
    jingle(later(synth, 0.08), 7, 0.12)
    found(synth)
  },
  "stillBird flutters"(synth) {
    mumble(synth, { pitch: 392, syllables: 2, loud: 0.26 })
    for (const after of beats(10, 0.8, 0.6))
      flap(synth, { pitch: 900, loud: 0.3, after })
  },
  /** Hollow, and not at all like a bird. */
  "stillBird clanks"(synth) {
    knock(synth, { pitch: 523, loud: 0.4 })
    chime(synth, 784, 0.2, 0.3)
  },
  "stillBird found"(synth) {
    chime(synth, 523, 0.24, 0.5)
    thump(later(synth, 0.06), 131, 0.3, 0.1, 0.3)
    found(synth)
  },
  "smallPrint mumbles": (synth) =>
    mumble(synth, { pitch: 262, syllables: 4, loud: 0.24 }),
  "smallPrint found": found,
  "pushyBooks thuds": (synth) => knock(synth, { pitch: 175, loud: 0.42 }),
  /** In goes one, and out comes another. */
  "pushyBooks slides"(synth) {
    thump(synth, 131, 0.4, 0.1, 0.4)
    breath(synth, { from: 500, to: 900, loud: 0.26, after: 0.2 })
    knock(synth, { pitch: 294, loud: 0.26, after: 0.34 })
  },
  "pushyBooks found"(synth) {
    thump(synth, 131, 0.4, 0.1, 0.4)
    found(synth)
  },
  "restlessLid grumbles"(synth) {
    thump(synth, 110, 0.4, 0.1, 0.4)
    mumble(synth, { pitch: 165, syllables: 3, loud: 0.34, after: 0.08 })
  },
  "restlessLid found"(synth) {
    gulp(synth, { from: 196, to: 523, loud: 0.34 })
    found(synth)
  },
}
