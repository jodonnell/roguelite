import { pitchOf } from "../scale"
import { bar, later, noise, type Synth, tone, vary } from "../synth"
import { bothWake, type Breath, pipe } from "./duet"
import type { FoeVoice } from "./voice"

/** The scale that she hangs from the ceiling, from the left or from the right. */
const SCALE = ["D4", "E4", "F4", "G4", "A4", "Bb4", "C5", "D5", "E5"].map(
  pitchOf,
)

/** Tin that was struck, and is hollow. */
const clank = (synth: Synth, pitch: number, length: number, loud: number) => {
  bar(synth, { pitch, length, loud })
  bar(synth, { pitch: pitch * 1.47, length: length * 0.6, loud: loud * 0.6 })
  noise(synth, { from: pitch * 5, q: 1, length: 0.04, loud: loud * 0.7 })
}

/** What she says of him, high and just as wordless. */
const nag = (synth: Synth, after: number, bits: number) => {
  for (let i = 0; i < bits; i += 1) {
    const from = vary([740, 830, 700][i % 3], 0.04)
    const say = { after: after + i * 0.09, attack: 0.012, length: 0.055 }
    const loud = 0.084 + (i % 2) * 0.03
    const up = { from, to: from * (i === bits - 1 ? 1.3 : 0.9), loud }
    tone(synth, { type: "square", cutoff: 1700, ...up, ...say })
  }
}

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** She sways to and fro, and her note slides down with her. */
  timber(synth) {
    const slides = { attack: 0.06, hold: 0.36, length: 0.32, loud: 0.195 }
    const sways = { rate: 5, depth: 24 }
    pipe(synth, {
      from: pitchOf("D5"),
      to: pitchOf("F4"),
      wobble: sways,
      ...slides,
    })
    ;[0, 0.3, 0.55].forEach((after, i) =>
      bar(synth, { pitch: 290 - i * 35, after, length: 0.1, loud: 0.111 }),
    )
  },
  /** She takes the pitch, a third higher each time. */
  scale(synth) {
    ;["D4", "F4", "A4"].forEach((note, i) => {
      const sung = { after: i * 0.23, attack: 0.03, hold: 0.1, length: 0.13 }
      pipe(synth, { from: pitchOf(note), loud: 0.168 + i * 0.03, ...sung })
    })
  },
  /** She sounds her A, as nobody else will. */
  chord(synth) {
    for (const after of [0, 0.4]) {
      const sung = {
        after,
        attack: 0.05,
        hold: 0.18,
        length: 0.14,
        loud: 0.176,
      }
      pipe(synth, { from: pitchOf("A4"), ...sung })
    }
  },
  /** On his back she goes, against her will. */
  skylark(synth) {
    clank(later(synth, 0.27), 520, 0.1, 0.17)
    const sung = { after: 0.32, attack: 0.44, length: 0.12, loud: 0.17 }
    const afraid = { rate: 11, depth: 28 }
    pipe(synth, { from: 440, to: 880, wobble: afraid, ...sung })
  },
  /** Her head is stuck, and rattles ever faster until it isn't. */
  dive(synth) {
    let after = 0
    for (let i = 0; i < 13; i += 1) {
      const pitch = vary(i % 2 ? 620 : 540, 0.02) * 1.025 ** i
      bar(synth, { pitch, after, length: 0.045, loud: 0.2 + i * 0.011 })
      after += 0.085 - i * 0.0043
    }
  },
  /** She has only her own breath, and it isn't much. */
  yodel(synth) {
    const inwards = { attack: 0.36, length: 0.08, loud: 0.26 }
    noise(synth, { from: 700, to: 2100, q: 1.6, ...inwards })
    // Then she tries both of her voices.
    const low = { after: 0.44, attack: 0.02, length: 0.11, loud: 0.24 }
    pipe(synth, { from: pitchOf("D4"), ...low })
    pipe(synth, { from: pitchOf("D5"), ...low, after: 0.6, length: 0.14 })
  },
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  timber(synth) {
    const falls = { attack: 0.1, length: 0.08, loud: 0.3 }
    noise(synth, { from: 420, to: 1300, ...falls })
  },
  // Her notes are heard one by one, and what he pumps as well.
  scale() {},
  chord() {},
  yodel() {},
  /** Up she goes. */
  skylark(synth) {
    const up = { attack: 0.02, hold: 0.06, length: 0.22, loud: 0.119 }
    pipe(synth, { from: 620, to: 1760, ...up })
    noise(synth, { from: 900, to: 2800, q: 1.2, ...up })
  },
  /** And down, with a whistle. */
  dive(synth) {
    const down = { attack: 0.02, hold: 0.1, length: 0.34 }
    pipe(synth, { from: 1650, to: 310, loud: 0.12, ...down })
    noise(synth, { from: 2300, to: 700, q: 1.3, loud: 0.085, ...down })
  },
}

/** A tall tin organ pipe: one clear note, and she knows it. */
export const treble: Partial<FoeVoice> = {
  wakes: bothWake,
  idle(synth, { beat }) {
    // She hops, on an edge that isn't round any more.
    const pitch = vary(beat % 2 ? 470 : 430, 0.03)
    bar(synth, { pitch, length: 0.05, loud: 0.05 })
  },
  windup(synth, attack) {
    WINDUPS[attack]?.(synth)
  },
  strike(synth, attack) {
    STRIKES[attack]?.(synth)
  },
  rest(synth, { attack }) {
    if (attack === "quarrel") {
      nag(synth, 0.5, 4)
      nag(synth, 1.17, 3)
      nag(synth, 1.88, 3)
      return
    }
    // Something in her hums on, lower and lower.
    const hums = { after: 0.15, attack: 0.1, hold: 0.2, length: 0.7 }
    const sinks = { from: 330, to: 262, wobble: { rate: 7, depth: 6 } }
    pipe(synth, { loud: 0.084, ...sinks, ...hums })
  },
  hit(synth) {
    // A blow on her is a note, if not one that she would choose.
    clank(synth, vary(494, 0.05), 0.15, 0.32)
    const oh = { after: 0.01, attack: 0.008, length: 0.1, loud: 0.13 }
    pipe(synth, { from: vary(988, 0.04), to: 830, ...oh })
  },
  /** A stopped pipe: a dull tap, and she doesn't deign to answer. */
  clang(synth) {
    bar(synth, { pitch: 392, length: 0.05, loud: 0.3 })
    noise(synth, { from: 1500, q: 1.5, length: 0.025, loud: 0.26 })
  },
  thud(synth) {
    clank(synth, 185, 0.7, 0.5)
    clank(later(synth, 0.09), 277, 0.4, 0.22)
    tone(synth, { from: 120, to: 48, length: 0.2, loud: 0.5 })
  },
  /** She rolls over the stones, to and fro, until she doesn't. */
  fell(synth) {
    clank(later(synth, 0.05), 220, 0.8, 0.4)
    let after = 0.35
    for (let i = 0; i < 9; i += 1) {
      const loud = 0.2 * (1 - i / 10)
      bar(synth, { pitch: i % 2 ? 330 : 294, after, length: 0.13, loud })
      after += 0.19 - i * 0.014
    }
    const last = { after: 0.15, attack: 0.03, hold: 0.2, length: 1.1 }
    pipe(synth, { from: pitchOf("A4"), to: pitchOf("D4"), loud: 0.17, ...last })
  },
}

/** Her scale comes twice, and the second time without its last note. */
const note = (nth: number) =>
  SCALE[(nth % (2 * SCALE.length - 1)) % SCALE.length]

/** The whole scale at once, one note after the other as they appear. */
export const hangScale = (synth: Synth) =>
  SCALE.forEach((from, i) => {
    const sung = { after: i * 0.05, attack: 0.01, hold: 0.03, length: 0.14 }
    pipe(synth, { from, loud: 0.14, ...sung })
  })

/** One of them comes down, and rings. */
export const dropNote = (synth: Synth, nth: number) => {
  const falls = { attack: 0.005, hold: 0.03, length: 0.24, loud: 0.17 }
  pipe(synth, { from: note(nth), to: note(nth) * 0.93, ...falls })
  bar(synth, { pitch: note(nth) * 2, length: 0.2, loud: 0.12 })
}

/** What she yodels: low and warm is to be jumped, thin and cracked is not. */
export const yodel = (synth: Synth, isHigh: boolean) => {
  if (!isHigh) {
    const warm: Breath = { attack: 0.06, hold: 0.25, length: 0.2, loud: 0.34 }
    pipe(synth, { from: pitchOf("D3"), ...warm })
    pipe(synth, { from: pitchOf("A3"), ...warm, loud: 0.17 })
    return
  }
  // It breaks, and breaks again.
  ;[659, 1175, 1047, 1245].forEach((from, i) => {
    const thin = {
      after: i * 0.07,
      attack: 0.006,
      length: i === 3 ? 0.22 : 0.05,
    }
    tone(synth, { type: "square", from, cutoff: 2300, loud: 0.12, ...thin })
    noise(synth, { from: from * 2, q: 6, loud: 0.1, ...thin })
  })
}
