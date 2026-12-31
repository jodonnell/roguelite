import { bar, later, noise, type Synth, tone, vary } from "../synth"
import { bothWake } from "./duet"
import type { FoeVoice } from "./voice"

/** Air through old leather: in, or out if `to` is lower than `from`. */
const breath = (
  synth: Synth,
  shape: { after?: number; attack: number; length: number; loud: number },
  [from, to]: readonly [number, number],
) => {
  noise(synth, { from, to, q: 1.4, ...shape })
  const lungs = { type: "sawtooth", cutoff: 520 } as const
  const loud = shape.loud * 0.55
  tone(synth, { ...lungs, from: from / 6, to: to / 6, ...shape, loud })
}

/** Two boards that have worked against each other for a hundred years. */
const creak = (synth: Synth, after: number, from: number, loud: number) => {
  for (let i = 0; i < 6; i += 1) {
    const grain = { after: after + i * 0.021, attack: 0.002, length: 0.02 }
    const pitch = from * (1 + i * 0.05)
    tone(synth, { type: "square", from: pitch, cutoff: 1300, loud, ...grain })
  }
}

/** What he says of her, low and without a word in it. */
const grumble = (synth: Synth, after: number, bits: number) => {
  for (let i = 0; i < bits; i += 1) {
    const from = vary(118 + (i % 3) * 17, 0.06)
    const say = { after: after + i * 0.115, attack: 0.02, length: 0.08 }
    const mouth = { cutoff: vary(850, 0.3), wobble: { rate: 29, depth: 9 } }
    const loud = 0.2 + (i % 2) * 0.07
    const down = { from, to: from * 0.86, loud }
    tone(synth, { type: "sawtooth", ...down, ...mouth, ...say })
  }
}

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** Four short snorts, each sooner than the last. */
  barge(synth) {
    ;[0, 0.24, 0.44, 0.6].forEach((after, i) => {
      const snort = { after, attack: 0.025, length: 0.1, loud: 0.3 + i * 0.05 }
      noise(synth, { from: 520 + i * 90, to: 330, q: 1.7, ...snort })
      const nose = { from: 125 + i * 16, to: 92, cutoff: 700 }
      tone(synth, { type: "sawtooth", ...nose, ...snort })
    })
  },
  /** One long breath in, and dust tickles him. */
  puffs(synth) {
    breath(synth, { attack: 0.55, length: 0.1, loud: 0.34 }, [280, 1250])
    for (const [i, after] of [0.38, 0.48, 0.57].entries()) {
      const tickle = { after, attack: 0.01, length: 0.04, loud: 0.11 }
      noise(synth, { from: 1900 + i * 350, q: 3, ...tickle })
    }
  },
  /** He opens as wide as he goes, board by board. */
  chord(synth) {
    breath(synth, { attack: 0.68, length: 0.1, loud: 0.26 }, [240, 820])
    ;[0.05, 0.27, 0.49].forEach((after, i) =>
      creak(synth, after, 175 + i * 45, 0.16),
    )
  },
  /** He is pressed flat, and it has to go somewhere. */
  skylark(synth) {
    const squeeze = { attack: 0.8, length: 0.08 }
    const rub = { rate: 33, depth: 24 }
    const up = { from: 165, to: 720, cutoff: 1900 }
    tone(synth, {
      type: "sawtooth",
      loud: 0.19,
      wobble: rub,
      ...up,
      ...squeeze,
    })
    noise(synth, { from: 500, to: 2300, q: 4, loud: 0.2, ...squeeze })
    creak(synth, 0.33, 210, 0.13)
  },
  /** He climbs on what is left of her. It rings, and he is sorry. */
  pogo(synth) {
    ;[0.02, 0.16].forEach((after, i) => creak(synth, after, 150 + i * 40, 0.14))
    ;[0.3, 0.45, 0.57, 0.67].forEach((after, i) => {
      const pitch = 330 * 1.12 ** i
      bar(synth, { pitch, after, length: 0.1, loud: 0.2 + i * 0.03 })
    })
  },
}

const cough = (synth: Synth, after: number) => {
  const bark = { after, attack: 0.008, length: 0.11 }
  noise(synth, { from: 780, to: 380, q: 1, loud: 0.63, ...bark })
  tone(synth, {
    type: "sawtooth",
    from: 190,
    to: 95,
    cutoff: 900,
    loud: 0.45,
    ...bark,
  })
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  /** All of him is under way, and his boards clatter. */
  barge(synth) {
    noise(synth, { from: 260, to: 520, attack: 0.1, length: 0.6, loud: 0.3 })
    for (let i = 0; i < 6; i += 1) {
      const foot = { after: i * 0.11, length: 0.07, loud: 0.3 - i * 0.03 }
      tone(synth, { from: vary(105, 0.08), to: 58, ...foot })
      bar(synth, { pitch: vary(260, 0.1), ...foot, loud: 0.05 })
    }
  },
  // His coughs are heard one by one, and what he pumps as well.
  puffs() {},
  chord() {},
  /** A cork. She was the cork. */
  skylark(synth) {
    tone(synth, { from: 260, to: 940, length: 0.07, loud: 0.5 })
    noise(synth, { from: 900, length: 0.05, loud: 0.42 })
    const after = { after: 0.05, attack: 0.02, length: 0.4 }
    noise(synth, { from: 1500, to: 350, q: 0.8, loud: 0.2, ...after })
  },
  pogo: (synth) => creak(synth, 0, 210, 0.12),
}

/** He has no wind left, and gets it back with a whistle in it. */
const wheeze = (synth: Synth, after: number, loud: number) => {
  const inwards = { after, attack: 0.2, length: 0.1 }
  noise(synth, { from: 520, to: 900, q: 1.6, loud, ...inwards })
  const reed = { from: 740, to: 880, wobble: { rate: 13, depth: 22 } }
  tone(synth, { ...reed, loud: loud * 0.2, ...inwards })
  const out = { after: after + 0.33, attack: 0.05, length: 0.24 }
  noise(synth, { from: 700, to: 330, q: 1.4, loud: loud * 0.9, ...out })
}

/** A fat old bellows: leather, boards, and all the wind there is. */
export const huffkin: Partial<FoeVoice> = {
  wakes: bothWake,
  idle(synth, { beat }) {
    if (beat % 2) creak(synth, 0, vary(165, 0.1), 0.035)
    else breath(synth, { attack: 0.12, length: 0.2, loud: 0.06 }, [420, 260])
  },
  windup(synth, attack) {
    WINDUPS[attack]?.(synth)
  },
  strike(synth, attack) {
    STRIKES[attack]?.(synth)
  },
  rest(synth, { attack }) {
    if (attack === "quarrel") {
      // By turns with her, and he has more to say.
      grumble(synth, 0.05, 4)
      grumble(synth, 0.82, 3)
      grumble(synth, 1.42, 4)
      return
    }
    for (const after of [0.1, 0.75]) wheeze(synth, after, 0.17)
  },
  hit(synth) {
    // A slap on leather, and a little wind gets out.
    noise(synth, { from: vary(620, 0.1), length: 0.06, loud: 0.42 })
    const huff = { after: 0.02, attack: 0.012, length: 0.09, loud: 0.2 }
    noise(synth, { from: vary(1100, 0.1), to: 500, q: 2, ...huff })
    bar(synth, { pitch: vary(233, 0.05), length: 0.06, loud: 0.13 })
  },
  /** He is shut tight: a drum of leather, and nothing gets in. */
  clang(synth) {
    tone(synth, { from: 165, to: 104, length: 0.09, loud: 0.36 })
    noise(synth, { filter: "lowpass", from: 750, length: 0.05, loud: 0.3 })
  },
  thud(synth, attack) {
    tone(synth, { from: 112, to: 45, length: 0.24, loud: 0.5 })
    noise(synth, {
      filter: "lowpass",
      from: 520,
      to: 160,
      length: 0.2,
      loud: 0.4,
    })
    // Tin on stone, as he stands on her.
    if (attack === "pogo") {
      bar(synth, { pitch: vary(415, 0.04), length: 0.26, loud: 0.3 })
      return
    }
    creak(synth, 0.05, 160, 0.13)
  },
  /** All of it goes out of him, and then there is only leather. */
  fell(synth) {
    const out = { after: 0.1, attack: 0.05, hold: 0.3, length: 1.1 }
    const flutter = { rate: 15, depth: 13 }
    const down = { from: 208, to: 62, cutoff: 900 }
    tone(synth, {
      type: "sawtooth",
      wobble: flutter,
      loud: 0.2,
      ...down,
      ...out,
    })
    noise(synth, { from: 1200, to: 260, q: 0.9, loud: 0.2, ...out })
    creak(synth, 1.35, 130, 0.12)
    tone(later(synth, 1.5), { from: 95, to: 48, length: 0.2, loud: 0.3 })
  },
}

/** One of his balls of dust. */
export const puffOut = (synth: Synth) => cough(synth, 0)
