import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** The creak of a rope that something heavy hangs from. */
const creak = (synth: Synth, after: number, from: number, to: number) => {
  const shape = { after, attack: 0.05, length: 0.08 }
  noise(synth, { from, to, loud: 0.6, q: 15, ...shape })
  const strain = { from: from / 4, to: to / 4, cutoff: 1200, loud: 0.11 }
  tone(synth, { type: "sawtooth", ...strain, ...shape })
}

/** Each of its attacks has a warning of its own, to be known by ear. */
const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** It heaves its bell up: a groan that rises, and the creak of a yoke. */
  toll(synth) {
    const wobble = { rate: 7, depth: 7 }
    const shape = { attack: 0.6, length: 0.2, loud: 0.28, cutoff: 700 }
    tone(synth, { type: "sawtooth", from: 55, to: 165, wobble, ...shape })
    for (let i = 0; i < 4; i += 1) {
      const after = i * 0.18
      const from = 620 + i * 90
      noise(synth, { from, after, attack: 0.05, length: 0.1, loud: 0.3, q: 14 })
    }
  },
  /** Its claws tap the floor, faster and faster. */
  scuttle(synth) {
    let after = 0
    for (let i = 0; i < 11; i += 1) {
      const from = 520 + i * 55
      const shape = { after, length: 0.04, loud: 0.2 + i * 0.015, cutoff: 2400 }
      tone(synth, { type: "square", from, to: from / 2, ...shape })
      after += 0.1 - i * 0.007
    }
  },
  /** Chips rattle in the crack: small bells, going up. */
  peal(synth) {
    ;[587, 698, 784, 880, 1047, 1175].forEach((pitch, i) => {
      const after = i * 0.11
      bell(synth, { pitch, after, length: 0.3, loud: 0.2, bent: 0.02 })
    })
  },
  /** It hums with its mouth shut: smooth and level, with nothing struck in it. */
  echo(synth) {
    const hum = { attack: 0.6, hold: 0.08, length: 0.18 }
    for (const [from, loud] of [
      [146.8, 0.2],
      [149.6, 0.2],
      [293.7, 0.12],
      [440, 0.07],
    ]) {
      tone(synth, { from, loud, ...hum })
    }
  },
  /** Hand over hand up its rope: three heaves, with its bell knocking along. */
  hang(synth) {
    ;[0, 0.23, 0.46].forEach((after, i) => {
      creak(synth, after, 380 + i * 170, 640 + i * 230)
      const pitch = 294 + i * 55
      bar(synth, { pitch, after: after + 0.13, length: 0.1, loud: 0.3 })
    })
  },
  /** The rope is near to tearing: one thin, trembling creak, going down. */
  drop(synth) {
    const thread = { attack: 0.08, hold: 0.24, length: 0.18 }
    const wobble = { rate: 29, depth: 45 }
    const strain = { from: 830, to: 560, cutoff: 1900, loud: 0.15 }
    tone(synth, { type: "sawtooth", wobble, ...strain, ...thread })
    noise(synth, { from: 1300, to: 900, q: 11, loud: 0.4, ...thread })
  },
  /** It whirls its bell round and round over its head. */
  fling(synth) {
    ;[0, 0.25, 0.46, 0.63].forEach((after, i) => {
      const round = { after, attack: 0.09 - i * 0.015, length: 0.09 }
      const from = 420 + i * 130
      noise(synth, { from, to: from * 1.9, q: 2, loud: 0.3, ...round })
      tone(synth, { from: from / 2, to: from * 0.8, loud: 0.16, ...round })
    })
  },
  /** Its bell shivers under the hero's feet: one note, ever louder and denser. */
  shrug(synth) {
    let after = 0
    for (let i = 0; i < 10; i += 1) {
      const loud = 0.06 + i * 0.022
      bar(synth, { pitch: 392, after, length: 0.07, loud })
      after += 0.078 - i * 0.005
    }
  },
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  toll: (synth) =>
    bell(synth, { pitch: 147, length: 2.6, loud: 0.62, bent: 0.018 }),
  scuttle(synth) {
    const shape = { attack: 0.08, hold: 0.35, length: 0.4, loud: 0.4 }
    noise(synth, { filter: "lowpass", from: 260, to: 520, ...shape })
  },
  peal(synth) {
    bell(synth, { pitch: 392, length: 1.2, loud: 0.4, bent: 0.03 })
    noise(synth, { from: 700, to: 2600, length: 0.3, loud: 0.3 })
  },
  /** The walls send its toll back, first the near one and then the far one. */
  echo(synth) {
    bell(synth, { pitch: 147, length: 1.5, loud: 0.3, bent: 0.018 })
    bell(synth, { pitch: 147, after: 0.16, length: 1.6, loud: 0.2, bent: 0.03 })
    const wall = { attack: 0.12, length: 0.35, loud: 0.26 }
    noise(synth, { from: 260, to: 520, ...wall })
  },
  /** Up it goes, and then its rope complains at each end of its swing. */
  hang(synth) {
    const haul = { attack: 0.08, hold: 0.1, length: 0.25, loud: 0.26 }
    noise(synth, { from: 380, to: 1300, q: 1.6, ...haul })
    creak(synth, 0.55, 540, 420)
    creak(synth, 0.95, 420, 540)
    creak(synth, 1.35, 540, 420)
  },
  /** The rope tears, and what falls whistles. */
  drop(synth) {
    noise(synth, { from: 1700, to: 500, length: 0.06, loud: 0.42, q: 0.8 })
    const fall = { after: 0.03, attack: 0.05, hold: 0.15, length: 0.2 }
    tone(synth, { from: 620, to: 130, loud: 0.22, ...fall })
  },
  /** The bell grinds along the floor, turns round, and comes back. */
  fling(synth) {
    bell(synth, { pitch: 196, length: 0.7, loud: 0.36, bent: 0.04 })
    const out = { attack: 0.04, hold: 0.35, length: 0.5, loud: 0.34 }
    noise(synth, { from: 620, to: 250, q: 1.4, ...out })
    const back = { after: 0.95, attack: 0.6, hold: 0.2, length: 0.12 }
    noise(synth, { from: 250, to: 620, q: 1.4, loud: 0.34, ...back })
  },
  shrug(synth) {
    bell(synth, { pitch: 196, length: 1.4, loud: 0.5, bent: 0.03 })
    const ring = { attack: 0.03, length: 0.3, loud: 0.3 }
    noise(synth, { from: 400, to: 1500, ...ring })
  },
}

/** What keeps it where it is, which is when to hit it. */
const RESTS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** Its claw is stuck in the wall, and it tugs at it. */
  scuttle(synth) {
    for (const [i, after] of [0.3, 0.55, 0.95, 1.12].entries()) {
      const tug = { after, attack: 0.03, length: 0.07, loud: 0.26, q: 6 }
      noise(synth, { from: 900 + (i % 2) * 260, to: 1300, ...tug })
    }
  },
  /** The crab has its bell on again, and is dizzy in there. */
  fling(synth) {
    bar(synth, { pitch: 196, length: 0.25, loud: 0.36 })
    bar(synth, { pitch: 233, after: 0.22, length: 0.12, loud: 0.16 })
    bar(synth, { pitch: 208, after: 0.4, length: 0.12, loud: 0.1 })
  },
  /** Its bell is stuck in the floor: whatever it does in there sounds dull. */
  drop(synth) {
    bar(synth, { pitch: 110, length: 0.5, loud: 0.42 })
    for (const after of [0.6, 0.78, 1.25, 1.43]) {
      const knock = { after, length: 0.07, loud: 0.24 }
      tone(synth, { type: "triangle", from: 175, to: 120, ...knock })
    }
  },
}

/** The boss: a cracked bell, with a crab in it. */
export const tollcrab: Partial<FoeVoice> = {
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
    // The claw first, and the bell that shakes with it.
    const claw = { length: 0.06, loud: 0.3, cutoff: 2200 }
    tone(synth, { type: "square", from: vary(620, 0.08), to: 340, ...claw })
    const pitch = vary(440, 0.03)
    bell(synth, { pitch, length: 0.5, loud: 0.26, bent: 0.03 })
  },
  clang(synth) {
    // It is pulled down to the floor, and can't ring.
    bar(synth, { pitch: vary(165, 0.03), length: 0.2, loud: 0.4 })
    noise(synth, { from: 1200, q: 0.8, length: 0.03, loud: 0.22 })
  },
}

/** Its bell cracks further. After that it is deeper, and more out of tune. */
export const crackOpen = (synth: Synth, cracks: number) => {
  for (const after of [0, 0.05, 0.13]) {
    noise(synth, { from: 2100, after, length: 0.05, loud: 0.42, q: 0.6 })
  }
  tone(synth, { from: 160, to: 38, length: 0.5, loud: 0.5 })
  const pitch = 147 / (1 + cracks * 0.12)
  bell(later(synth, 0.06), {
    pitch,
    length: 2.6,
    loud: 0.5,
    bent: 0.02 + cracks * 0.018,
  })
}
