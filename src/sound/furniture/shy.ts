import { glow, tinkle } from "../glass"
import {
  beats,
  breath,
  creak,
  flap,
  flick,
  knock,
  mumble,
  thump,
} from "../materials"
import { pitchOf } from "../scale"
import { bar, later, noise, type Synth, tone, vary } from "../synth"
import type { Sounds } from "./sounds"

/** Something is behind it: stone and lead, and a hollow under them. */
const cracks = (synth: Synth) => {
  knock(synth, { pitch: vary(230, 0.1), loud: 0.5, length: 0.1 })
  noise(synth, { from: 900, to: 420, attack: 0.002, length: 0.12, loud: 0.42 })
  tone(synth, { from: 98, to: 82, after: 0.03, length: 0.3, loud: 0.26 })
}
/** It lies there, in small panes, and light comes out. */
const breaks = (synth: Synth) => {
  thump(synth, 58, 0.62, 0.3, 0.4)
  noise(synth, { from: 1100, to: 260, q: 0.6, length: 0.4, loud: 0.36 })
  tinkle(later(synth, 0.05), 8, 0.07)
  for (const [i, note] of ["D5", "A5"].entries()) {
    glow(later(synth, 0.3 + i * 0.1), pitchOf(note), 0.13, 0.6)
  }
}
const wall = (name: string): Sounds => ({
  [`${name} cracks`]: cracks,
  [`${name} breaks`]: breaks,
})

const lampRings = (synth: Synth) => {
  bar(synth, { pitch: vary(587, 0.02), length: 0.5, loud: 0.34 })
  tone(synth, { from: 294, to: 262, length: 0.16, loud: 0.3 })
}
const lampClicks = (synth: Synth) => {
  knock(synth, { pitch: 294, loud: 0.4, length: 0.06 })
}

/** What keeps a secret, and lets it out in the end. */
export const shy: Sounds = {
  ...wall("thinWall"),
  ...wall("farDoor"),
  ...wall("litDoor"),
  ...wall("sealedDoor"),
  /** It hums, fuller with each pane that it has. */
  "greatWindow hums"(synth) {
    for (const note of ["D4", "A4", "D5"]) glow(synth, pitchOf(note), 0.17, 0.9)
  },
  "nobodysLamp rings": lampRings,
  "leadBed rings": lampRings,
  "leftBehind rings": lampRings,
  "leadBed cold": lampClicks,
  "leftBehind cold": lampClicks,
  /** The first three notes of a song that was sung at a bed. */
  "leftBehind taken"(synth) {
    for (const [i, pitch] of [392, 330, 392].entries()) {
      glow(later(synth, i * 0.24), pitch, 0.24, 0.8)
    }
  },
  /** A sigh, from somewhere low. */
  "leadBed empty"(synth) {
    noise(synth, { from: 420, to: 180, attack: 0.2, length: 0.6, loud: 0.3 })
  },
  "leadBed takes"(synth) {
    for (const [i, pitch] of [392, 330, 262, 196].entries()) {
      glow(later(synth, i * 0.13), pitch, 0.24, 0.8)
    }
  },
  "shyShutters slams"(synth) {
    knock(synth, { pitch: 262, loud: 0.62 })
    knock(synth, { pitch: 220, loud: 0.5, after: 0.05 })
  },
  /** Slowly, and with a giggle. */
  "shyShutters opens"(synth) {
    creak(synth, { from: 247, to: 392, attack: 0.3, length: 0.14, loud: 0.5 })
    const giggle = { syllables: 4, apart: 0.075, bends: 1.2 }
    mumble(synth, { pitch: 523, loud: 0.14, after: 0.45, ...giggle })
  },
  "pinwheel whirs"(synth) {
    for (const [i, after] of beats(13, 0.62, 1.7).entries()) {
      flick(synth, { pitch: 800 + i * 60, loud: 0.3, after })
    }
    tone(synth, { from: 294, to: 440, attack: 0.4, length: 0.26, loud: 0.13 })
  },
  "mothShelf flutters"(synth) {
    for (const after of beats(7, 0.36)) {
      flap(synth, { pitch: vary(1100, 0.15), loud: 0.26, after, length: 0.03 })
    }
    glow(later(synth, 0.2), pitchOf("A5"), 0.15, 0.4)
  },
  "politeKnight creaks": (synth) =>
    creak(synth, { from: 330, to: 392, attack: 0.1, length: 0.07, loud: 0.46 }),
  "politeKnight huffs"(synth) {
    breath(synth, {
      from: 620,
      to: 330,
      attack: 0.03,
      length: 0.17,
      loud: 0.42,
    })
    bar(synth, { pitch: 330, length: 0.1, loud: 0.17 })
  },
  /** Armor bends, slowly, and somebody coughs in it. */
  "politeKnight gives"(synth) {
    creak(synth, { from: 175, to: 262, attack: 0.36, length: 0.2, loud: 0.5 })
    for (const after of [0.06, 0.24, 0.42]) {
      bar(synth, { pitch: vary(370, 0.06), after, length: 0.12, loud: 0.26 })
    }
    mumble(synth, {
      pitch: 123,
      syllables: 2,
      loud: 0.3,
      after: 0.66,
      cutoff: 700,
    })
  },
}
