import { pitchOf } from "../scale"
import { later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** The lower of her two honks. The other is a fifth above it. */
const LOW_HONK = pitchOf("F3")
const FIFTH = 3 / 2

/** A car horn in a feather bed. She has never been so offended. */
const horn = (
  synth: Synth,
  pitch: number,
  loud: number,
  length = 0.2,
  hold = 0.12,
) => {
  // Two reeds that don't agree, and a throat that opens and shuts.
  for (const [part, from] of [
    [1, pitch],
    [0.8, pitch * 1.26],
  ]) {
    const say = { attack: 0.025, hold, length, cutoff: pitch * 5 }
    const wobble = { rate: 31, depth: from * 0.022 }
    const down = { from: from * 1.03, to: from * 0.9 }
    tone(synth, {
      type: "sawtooth",
      loud: loud * part,
      wobble,
      ...down,
      ...say,
    })
  }
  const nose = { attack: 0.02, hold, length: length * 0.8, loud: loud * 0.7 }
  noise(synth, { from: pitch * 4.2, q: 5, ...nose })
  // All that down swallows the end of it.
  const down = { attack: 0.03, length: 0.18, loud: loud * 0.7 }
  noise(synth, { filter: "lowpass", from: 420, to: 180, ...down })
}

/** A stitch: the needle goes in, and pulls its thread through the cloth. */
const stitch = (
  synth: Synth,
  after: number,
  length: number,
  from: number,
  loud = 0.3,
) => {
  const prick = { after, attack: 0.001, length: 0.02, loud: loud * 0.7 }
  noise(synth, { from: 3000, q: 2, ...prick })
  const pull = { after: after + 0.03, attack: length * 0.5, length: length / 3 }
  noise(synth, { from, to: from * 2.1, q: 7, loud, ...pull })
  tone(synth, { from: from / 2, to: from, loud: loud * 0.3, ...pull })
}

/** A sheet that is snapped in the wind. */
const snap = (synth: Synth, after: number, loud: number) => {
  const gust = { after, attack: 0.13, length: 0.05, loud: loud * 0.6 }
  noise(synth, { from: 380, to: 1500, q: 0.9, ...gust })
  const crack = { after: after + 0.14, attack: 0.002, length: 0.06, loud }
  noise(synth, { from: 1900, to: 900, q: 0.5, ...crack })
  const cloth = { after: after + 0.17, attack: 0.05, length: 0.24 }
  noise(synth, { from: 850, to: 300, q: 0.8, loud: loud * 0.4, ...cloth })
}

const flap = (synth: Synth, after: number, loud: number) => {
  const wing = { after, attack: 0.05, length: 0.1, loud }
  noise(synth, { from: 300, to: 620, q: 0.9, ...wing })
}

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** Two long stitches along the way that she will come. */
  swoop(synth) {
    stitch(synth, 0, 0.4, 700)
    stitch(synth, 0.46, 0.52, 950, 0.36)
  },
  /** Many small ones, up and down as she will go. */
  hem(synth) {
    ;[0, 0.21, 0.42, 0.63, 0.84].forEach((after, i) =>
      stitch(synth, after, 0.2, i % 2 ? 1250 : 720, 0.27 + i * 0.025),
    )
  },
  /** Stitches too, but she swells, and there is a squeak where it will burst. */
  leak(synth) {
    ;[0, 0.22, 0.42, 0.6].forEach((after, i) =>
      stitch(synth, after, 0.19, 640 + i * 170, 0.24),
    )
    const squeak = { after: 0.74, attack: 0.28, length: 0.14, loud: 0.14 }
    const rub = { rate: 38, depth: 70 }
    tone(synth, {
      type: "triangle",
      from: 900,
      to: 2100,
      wobble: rub,
      ...squeak,
    })
    noise(synth, { from: 1800, to: 4200, q: 9, ...squeak, loud: 0.17 })
  },
  /** A deck of cards, riffled. */
  quills(synth) {
    let after = 0
    for (let i = 0; i < 22; i += 1) {
      const card = { after, attack: 0.001, length: 0.016 }
      const loud = 0.12 + i * 0.012
      noise(synth, { from: 1100 + i * 95, q: 2.4, loud, ...card })
      tone(synth, { from: 300 + i * 22, loud: loud * 0.6, ...card })
      after += 0.062 - i * 0.0021
    }
  },
  /** A very deep breath in. */
  tuck(synth) {
    const breath = { attack: 0.78, length: 0.12 }
    noise(synth, { from: 260, to: 1500, q: 1.3, loud: 0.34, ...breath })
    const chest = { from: 82, to: 196, cutoff: 620, loud: 0.24 }
    tone(synth, { type: "sawtooth", ...chest, ...breath })
  },
  /** She plumps them up first: three pats, each higher. */
  pillows(synth) {
    ;[0, 0.27, 0.54].forEach((after, i) => {
      const from = 185 + i * 62
      const pat = { after, attack: 0.012, length: 0.13 }
      tone(synth, { from, to: from * 1.5, loud: 0.34, ...pat })
      noise(synth, { from: 720 + i * 240, q: 1, loud: 0.26, ...pat })
    })
  },
  /** Her throat rattles as she draws back her neck, higher and higher. */
  honk(synth) {
    let after = 0
    for (let i = 0; i < 15; i += 1) {
      const from = 150 * 1.055 ** i
      const croak = { after, attack: 0.004, length: 0.035, cutoff: 1500 }
      const loud = 0.21 + i * 0.018
      tone(synth, { type: "sawtooth", from, to: from * 0.8, loud, ...croak })
      after += 0.072 - i * 0.0014
    }
  },
  /** Pearls shiver on their string. */
  moult(synth) {
    for (let i = 0; i < 19; i += 1) {
      const loud = 0.11 + 0.17 * Math.sin((i / 19) * Math.PI * 0.8)
      const pearl = { after: i * 0.043, attack: 0.001, length: 0.032, loud }
      const from = vary(i % 2 ? 2150 : 1810, 0.02)
      tone(synth, { type: "triangle", from, ...pearl })
    }
  },
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  swoop(synth) {
    snap(synth, 0, 0.42)
    const by = { after: 0.25, attack: 0.3, length: 0.45, loud: 0.17 }
    noise(synth, { from: 480, to: 900, q: 0.8, ...by })
  },
  hem(synth) {
    for (const after of [0, 0.6, 1.1]) snap(synth, after, 0.3)
  },
  /** Rude, and there is no end to it. */
  leak(synth) {
    const air = { attack: 0.02, hold: 1.1, length: 0.7 }
    const flutter = { rate: 24, depth: 46 }
    const rude = { from: 420, to: 150, cutoff: 1700, loud: 0.15 }
    tone(synth, { type: "sawtooth", wobble: flutter, ...rude, ...air })
    const lips = { rate: 17, depth: 90 }
    const high = { from: 640, to: 280, cutoff: 2300, loud: 0.055 }
    tone(synth, { type: "square", wobble: lips, ...high, ...air })
    noise(synth, { from: 2600, to: 900, q: 0.7, loud: 0.05, ...air })
  },
  /** Down she comes, with all the air of the room under her. */
  tuck(synth) {
    const fall = { attack: 0.2, length: 0.16 }
    noise(synth, { from: 900, to: 260, q: 0.7, loud: 0.3, ...fall })
  },
  // Quills, pillows and honks are heard one by one, as they come.
  quills() {},
  pillows() {},
  honk() {},
  /** Almost nothing. */
  moult(synth) {
    const falls = { attack: 0.4, hold: 0.5, length: 0.8, loud: 0.022 }
    noise(synth, { from: 3300, to: 2400, q: 0.6, ...falls })
  },
}

const RESTS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** There is nothing left in her but a sigh. */
  leak(synth) {
    const sigh = { after: 0.1, attack: 0.15, length: 0.7 }
    noise(synth, { from: 700, to: 230, q: 0.9, loud: 0.17, ...sigh })
    tone(synth, { from: 175, to: 88, loud: 0.13, ...sigh })
  },
  /** She is out of breath. */
  honk(synth) {
    for (const after of [0.15, 0.5, 0.85]) {
      const pant = { after, attack: 0.08, length: 0.13, loud: 0.13 }
      noise(synth, { from: 620, to: 430, q: 1.6, ...pant })
    }
  },
  hem: (synth) => whump(synth, 0.3),
}

/** All of her comes down flat, and there are four hundred geese in her. */
const whump = (synth: Synth, loud: number) => {
  tone(synth, { from: 118, to: 44, attack: 0.008, length: 0.26, loud })
  const flat = { attack: 0.008, length: 0.2, loud: loud * 0.9 }
  noise(synth, { filter: "lowpass", from: 620, to: 180, ...flat })
  const puff = { after: 0.04, attack: 0.07, length: 0.34, loud: loud * 0.2 }
  noise(synth, { from: 1700, to: 800, q: 0.6, ...puff })
}

/** The boss of the drying loft: a quilt that was four hundred geese once. */
export const eiderdowager: Partial<FoeVoice> = {
  /** Linen rustles, a goose yawns, and wings beat. Then she says who she is. */
  wakes(synth) {
    for (const [i, after] of [0.05, 0.2, 0.42].entries()) {
      const linen = { after, attack: 0.07, length: 0.16, loud: 0.12 }
      noise(synth, { from: 1500 - i * 200, to: 2300, q: 0.7, ...linen })
    }
    const yawn = { after: 0.2, attack: 0.3, length: 0.35, loud: 0.15 }
    const wide = { from: 190, to: 340, cutoff: 1100 }
    tone(synth, { type: "sawtooth", ...wide, ...yawn })
    ;[0.7, 0.92, 1.12, 1.3].forEach((after, i) =>
      flap(synth, after, 0.26 + i * 0.04),
    )
  },
  idle(synth, { beat }) {
    flap(synth, 0, 0.09)
    if (beat % 2) flap(synth, 0.3, 0.07)
  },
  windup(synth, attack) {
    WINDUPS[attack]?.(synth)
  },
  strike(synth, attack) {
    STRIKES[attack]?.(synth)
  },
  rest(synth, { attack }) {
    RESTS[attack]?.(synth)
  },
  hit(synth) {
    // Down, and somewhere in it a goose that minds.
    const from = vary(210, 0.1)
    tone(synth, { from, to: from * 0.5, length: 0.12, loud: 0.4 })
    noise(synth, { from: vary(900, 0.1), q: 0.7, length: 0.09, loud: 0.4 })
    const goose = { from: vary(466, 0.06), to: 370, cutoff: 1900 }
    const minds = { after: 0.02, length: 0.06, loud: 0.17 }
    tone(synth, { type: "sawtooth", ...goose, ...minds })
  },
  thud: (synth) => whump(synth, 0.62),
  /** One honk is held, turns into many, and they go away over the fields. */
  fell(synth) {
    horn(later(synth, 0.1), LOW_HONK, 0.34, 0.5, 0.35)
    for (let i = 0; i < 15; i += 1) {
      const far = i / 15
      const at = later(synth, vary(0.85 + i * 0.17, 0.04))
      const pitch = LOW_HONK * [2, 2.25, 1.8, 2.4, 2][i % 5]
      const loud = 0.13 * (1 - far) ** 1.5 + 0.012
      // From far off, only the low part of it comes through.
      const say = { attack: 0.02, length: 0.12, cutoff: 1700 - 1000 * far }
      const down = { from: pitch, to: pitch * 0.86 }
      tone(at, { type: "sawtooth", loud, ...down, ...say })
    }
  },
}

/** What she honks: low or high along the floor, or to say who she is. */
export const honk = (synth: Synth, how: "low" | "high" | "grand") => {
  if (how === "grand") {
    horn(synth, LOW_HONK, 0.4, 0.4, 0.3)
    horn(later(synth, 0.08), LOW_HONK * FIFTH, 0.2, 0.4, 0.22)
  } else if (how === "high") horn(synth, LOW_HONK * FIFTH, 0.24)
  else horn(synth, LOW_HONK, 0.3)
}

/** A seam bursts. The second is longer and lower than the first. */
export const ripSeam = (synth: Synth, seams: number) => {
  const isLast = seams > 1
  const long = isLast ? 0.62 : 0.38
  const high = isLast ? 0.7 : 1
  const threads = isLast ? 15 : 10
  for (let i = 0; i < threads; i += 1) {
    // Thread by thread, faster and faster.
    const after = long * (i / threads) ** 0.7
    const from = high * (1300 + 1500 * (i / threads))
    noise(synth, { from, q: 0.8, after, length: 0.035, loud: 0.42 })
  }
  const poof = later(synth, long)
  tone(poof, { from: 150 * high, to: 48, length: 0.34, loud: 0.42 })
  const down = { attack: 0.03, length: 0.6, loud: 0.3 }
  noise(poof, { from: 900 * high, to: 320, q: 0.5, ...down })
}
