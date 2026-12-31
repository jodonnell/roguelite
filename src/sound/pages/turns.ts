import { glow, tinkle } from "../glass"
import {
  beats,
  chime,
  chimes,
  click,
  creak,
  flap,
  knock,
  thump,
} from "../materials"
import { pitchOf } from "../scale"
import { bell, later, noise, type Synth, tone, vary } from "../synth"

/** A large sheet goes over, and lands. */
export const turnPage = (synth: Synth) => {
  const over = { attack: 0.09, length: vary(0.18, 0.15), q: 0.8 }
  noise(synth, { from: vary(900, 0.12), to: 1700, loud: 0.26, ...over })
  const pat = { after: 0.27, length: 0.06 }
  noise(synth, { filter: "lowpass", from: 700, loud: 0.2, ...pat })
  tone(synth, { from: 150, to: 95, loud: 0.17, ...pat })
}

/** What each part of the end adds to the one before it. */
const ENDINGS = [
  ["D4", "A4", "D5"],
  ["D4", "F4", "A4", "D5", "F5"],
  ["D4", "F4", "A4", "D5", "F5", "A5", "D6"],
] as const

/** The pages that have something of their own as they are opened, and their keys. */
export const pageSounds = {
  /** The story ends, for the first, the second or the third time. */
  told(synth: Synth, { part }: Readonly<{ part: 1 | 2 | 3 }>) {
    turnPage(synth)
    const notes = ENDINGS[part - 1]
    chimes(later(synth, 0.34), notes, 0.2, 0.15, 2)
    const at = later(synth, 0.34 + notes.length * 0.2)
    for (const note of ["D3", "A3", ...notes.slice(0, 2)]) {
      const swell = { attack: 0.5, hold: 0.4, length: 1.2, loud: 0.1 }
      tone(at, { type: "triangle", from: pitchOf(note), ...swell })
    }
    if (part < 3) return
    // Once more the great bell, whole and at peace.
    bell(at, { pitch: pitchOf("D3"), length: 3, loud: 0.22 })
    tinkle(later(at, 0.2), 9, 0.04)
  },
  /** A cock crows, sleepily. */
  dayBroke(synth: Synth) {
    for (const [after, from, to, length] of [
      [0, 294, 330, 0.09],
      [0.17, 330, 349, 0.08],
      [0.31, 392, 494, 0.24],
      [0.68, 466, 262, 0.5],
    ] as const) {
      const throat = { after, attack: 0.04, length, loud: 0.17, cutoff: 1500 }
      const wobble = { rate: 13, depth: 9 }
      tone(synth, { type: "sawtooth", from, to, wobble, ...throat })
    }
    glow(later(synth, 0.3), pitchOf("D4"), 0.2, 1)
  },
  /** An old book, with a spine that is stiff. */
  chronicleOpened(synth: Synth) {
    creak(synth, { from: 131, to: 175, attack: 0.09, length: 0.09, loud: 0.42 })
    thump(later(synth, 0.17), 82, 0.42, 0.14, 0.1)
    turnPage(later(synth, 0.24))
    chime(later(synth, 0.5), pitchOf("D4"), 0.13, 0.9)
  },
  /** Doors that creak, and cloth behind them. */
  wardrobeOpened(synth: Synth) {
    creak(synth, { from: 196, to: 294, attack: 0.14, length: 0.09, loud: 0.42 })
    creak(synth, {
      from: 220,
      to: 330,
      after: 0.12,
      attack: 0.1,
      length: 0.09,
      loud: 0.3,
    })
    for (const after of [0.26, 0.36, 0.44]) {
      flap(synth, { pitch: 620, loud: 0.34, after })
    }
  },
  /** A glass is held at its rim, and sings until it knows which key. */
  waitsForKey(synth: Synth) {
    glow(synth, pitchOf("A4"), 0.3, 1)
    glow(synth, pitchOf("D5"), 0.13, 1)
  },
  /** Two notes up, and a pane that is put in its place. */
  keySet(synth: Synth) {
    chimes(synth, ["D5", "G5"], 0.09, 0.17, 0.3)
    click(synth, { pitch: 520, loud: 0.34, after: 0.17, length: 0.04 })
  },
  keyRefused(synth: Synth) {
    thump(synth, 131, 0.42, 0.08, 0.1)
    knock(synth, { pitch: 175, loud: 0.34, after: 0.1 })
  },
  /** Quick panes, that fall back to where they were. */
  keysReset(synth: Synth) {
    beats(4, 0.28).forEach((after, i) => {
      click(synth, { pitch: 620 - i * 80, loud: 0.3, after, length: 0.04 })
      const pitch = pitchOf(["A5", "G5", "F5", "D5"][i])
      chime(later(synth, after), pitch, 0.12, 0.24)
    })
  },
}
