import { bar, bell, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

type Sounds = Readonly<Record<string, (synth: Synth) => void>>

/** Something large breathes in, where there is nobody. */
const breath = (synth: Synth, from: number, to: number, loud: number) =>
  noise(synth, { from, to, attack: 0.4, length: 0.14, loud, q: 1.6 })

/** Each is told by ear, as he is hard to see: cloth, leather, wool and brass. */
const WINDUPS: Sounds = {
  /** The cord of the lamp is pulled tight. */
  shove(synth) {
    for (const [i, after] of [0, 0.13, 0.26, 0.37].entries()) {
      const creak = { after, attack: 0.03, length: 0.08, loud: 0.26 }
      const from = 190 + i * 46
      tone(synth, { type: "triangle", from, to: from * 1.2, ...creak })
    }
    noise(synth, { from: 700, to: 1500, attack: 0.36, length: 0.1, loud: 0.2 })
  },
  /** An arm is lifted that isn't there: a sleeve, going up and up. */
  slap(synth) {
    breath(synth, 300, 1500, 0.44)
    tone(synth, { from: 110, to: 330, attack: 0.44, length: 0.12, loud: 0.3 })
  },
  /** Fingertips on floorboards, far aside. */
  sweep(synth) {
    for (const [i, after] of [0, 0.09, 0.18, 0.36, 0.45, 0.54].entries()) {
      const tap = { after, attack: 0.012, length: 0.06, loud: 0.32 }
      tone(synth, { from: 420 - (i % 3) * 70, to: 260, ...tap })
    }
    breath(synth, 240, 620, 0.3)
  },
  /** Two of them, drawing apart. */
  clap(synth) {
    for (const [i, from] of [220, 277].entries()) {
      const drawn = { after: i * 0.05, attack: 0.4, length: 0.16, loud: 0.24 }
      tone(synth, { type: "triangle", from, to: from * 2, ...drawn })
    }
    breath(synth, 500, 2100, 0.3)
  },
  /** Wool goes over the floor, looking for something. */
  fetch(synth) {
    noise(synth, { from: 380, to: 520, attack: 0.2, length: 0.3, loud: 0.22 })
  },
}

const STRIKES: Sounds = {
  fetch(synth) {
    noise(synth, { from: 520, to: 340, length: 0.14, loud: 0.24 })
  },
  shove(synth) {
    noise(synth, { from: 900, to: 300, length: 0.2, loud: 0.4 })
  },
  slap(synth) {
    noise(synth, { from: 1800, to: 300, length: 0.16, loud: 0.5 })
    tone(synth, { from: 130, to: 44, after: 0.05, length: 0.26, loud: 0.7 })
  },
  sweep(synth) {
    const past = { attack: 0.08, hold: 0.1, length: 0.3, loud: 0.46 }
    noise(synth, { from: 300, to: 1200, ...past })
  },
  clap(synth) {
    noise(synth, { from: 1500, to: 500, attack: 0.05, length: 0.1, loud: 0.4 })
    tone(synth, { from: 170, to: 60, after: 0.1, length: 0.22, loud: 0.66 })
    noise(synth, { from: 2400, to: 700, after: 0.1, length: 0.12, loud: 0.5 })
  },
}

/** What was sung at that bed, when somebody still sat on it. */
const LULLABY = [392, 330, 392, 330, 440, 392, 349, 330] as const

/** The page turns: the first notes, one lower each time, and he hums along. */
const hums = (synth: Synth, lower: number) => {
  for (const [i, pitch] of LULLABY.slice(0, 4).entries()) {
    const note = { after: i * 0.24, attack: 0.05, length: 0.4, loud: 0.26 }
    tone(synth, { type: "triangle", from: (pitch / lower) * 0.5, ...note })
  }
}

const ANTICS: Sounds = {
  /** Boards creak, one after the other, and nearer. */
  wakes(synth) {
    for (const [i, after] of [0, 0.5, 0.95, 1.3].entries()) {
      const creak = { after, attack: 0.1, length: 0.18, loud: 0.2 + i * 0.05 }
      const from = 98 + i * 22
      tone(synth, { type: "triangle", from, to: from * 1.3, ...creak })
    }
    noise(synth, { from: 260, to: 120, after: 1.7, length: 0.9, loud: 0.24 })
  },
  "page 1": (synth) => hums(synth, 1),
  "page 2": (synth) => hums(synth, 1.33),
  slaps(synth) {
    tone(synth, { from: 120, to: 36, length: 0.36, loud: 0.8 })
    noise(synth, { from: 480, to: 160, length: 0.2, loud: 0.4 })
  },
  shoves(synth) {
    bar(synth, { pitch: 392, length: 0.4, loud: 0.3 })
  },
  sweeps(synth) {
    noise(synth, { from: 700, to: 2400, length: 0.18, loud: 0.26 })
  },
  claps(synth) {
    tone(synth, { from: 160, to: 60, length: 0.2, loud: 0.7 })
    noise(synth, { from: 1900, to: 600, length: 0.16, loud: 0.5 })
  },
  takes(synth) {
    bar(synth, { pitch: 330, length: 0.3, loud: 0.3 })
  },
  /** Gulp. It rings all the way down. */
  swallows(synth) {
    tone(synth, { from: 260, to: 74, length: 0.4, loud: 0.6 })
    for (const [i, pitch] of [784, 659, 523, 392].entries()) {
      bell(synth, { pitch, after: 0.2 + i * 0.13, length: 0.7, loud: 0.2 })
    }
  },
  /** He puts his hands before his eyes. He sounds rather small. */
  caught(synth) {
    tone(synth, { from: 523, to: 330, attack: 0.03, length: 0.4, loud: 0.34 })
    bar(synth, { pitch: 392, length: 0.4, loud: 0.3 })
  },
  "in his face"(synth) {
    bell(synth, { pitch: 392, length: 1, loud: 0.42 })
    ANTICS.caught(synth)
  },
}

/** The one under the bed. */
export const nobody: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 4) return
    noise(synth, { from: 210, to: 300, attack: 0.3, length: 0.4, loud: 0.1 })
  },
  windup: (synth, attack) => (WINDUPS[attack] ?? WINDUPS.slap)(synth),
  strike: (synth, attack) => (STRIKES[attack] ?? STRIKES.slap)(synth),
  antics: ANTICS,
  hit(synth) {
    // An empty coat, beaten like a carpet.
    noise(synth, { from: vary(420, 0.1), q: 1, length: 0.09, loud: 0.44 })
    tone(synth, { from: vary(140, 0.06), to: 90, length: 0.08, loud: 0.34 })
  },
  fell(synth) {
    // And now all of the song, as somebody has stayed until the end of it.
    for (const [i, pitch] of LULLABY.entries()) {
      const after = 1.1 + i * 0.42
      bell(synth, { pitch, after, length: 1.8, loud: 0.2 })
      if (i % 2 === 0)
        tone(synth, { from: pitch / 4, after, length: 0.8, loud: 0.2 })
    }
  },
}
