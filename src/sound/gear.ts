import type { GameEvent } from "@/src/sim/events"
import { glow, tinkle } from "./glass"
import {
  beats,
  chimes,
  click,
  creak,
  flap,
  flick,
  knock,
  thump,
} from "./materials"
import { pitchOf, rising } from "./scale"
import {
  bar,
  bell,
  later,
  noise,
  softer,
  type Synth,
  tone,
  vary,
} from "./synth"

/*
 * What is worn. The better a piece is, the more glasses sing as it comes down, and
 * the longer they do.
 */

type Of<Type extends GameEvent["type"]> = Extract<GameEvent, { type: Type }>

const TIER_NOTES = [
  ["D4", "A4"],
  ["D4", "A4", "D5"],
  ["D4", "A4", "D5", "F5"],
  ["D4", "A4", "D5", "F5", "A5"],
  ["D4", "A4", "D5", "F5", "A5", "D6"],
]
/** From this tier on, there is a choir far off. */
const STARLIGHT = 4

export const letterLands = (synth: Synth) => {
  flick(synth, { pitch: 1300, loud: 0.2 })
  noise(synth, { from: 1500, to: 700, length: 0.09, loud: 0.12 })
}

export const pennyLands = (synth: Synth) =>
  bar(synth, { pitch: vary(988, 0.05), length: 0.16, loud: 0.13 })

export const skittleLands = (synth: Synth) =>
  knock(synth, { pitch: vary(330, 0.08), loud: 0.4, length: 0.09 })

/** What each set says as it wakes. The third piece makes it say it louder. */
const SETS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** A heavy latch. */
  nightPorter(synth) {
    click(synth, { pitch: 220, loud: 0.62, length: 0.09 })
    knock(synth, { pitch: 131, loud: 0.62, after: 0.12, length: 0.16 })
  },
  /** The bell of a bicycle. */
  latePost(synth) {
    for (const after of beats(8, 0.36)) {
      bar(synth, { pitch: 1175, after, length: 0.12, loud: 0.17 })
    }
  },
  /** The first stroke of a Sunday. */
  sundayBell: (synth) =>
    bell(synth, { pitch: pitchOf("D3"), length: 2.2, loud: 0.42 }),
  /** Gas that catches. */
  lamplighter(synth) {
    click(synth, { pitch: 700, loud: 0.3 })
    noise(synth, {
      from: 420,
      to: 1100,
      after: 0.07,
      attack: 0.05,
      length: 0.24,
      loud: 0.46,
    })
    glow(later(synth, 0.12), pitchOf("A4"), 0.2, 0.6)
  },
  /** A barrel organ that starts, and is in no hurry. */
  lastFair(synth) {
    for (const [i, note] of ["D4", "A4", "F4", "A4", "D5"].entries()) {
      const pipe = { after: i * 0.11, attack: 0.03, length: 0.12, loud: 0.17 }
      const from = pitchOf(note)
      tone(synth, { type: "square", from, cutoff: 1100, ...pipe })
    }
  },
  /** A match, in the dark. */
  smallHours(synth) {
    noise(synth, {
      from: 1300,
      to: 2100,
      attack: 0.05,
      length: 0.04,
      loud: 0.42,
    })
    noise(synth, {
      from: 1100,
      to: 420,
      after: 0.11,
      attack: 0.03,
      length: 0.3,
      loud: 0.34,
    })
  },
  /** One that rocks, and thinks about it, and falls. */
  skittleAlley(synth) {
    ;[0, 0.17, 0.29, 0.37].forEach((after, i) =>
      knock(synth, { pitch: 247 + i * 30, after, loud: 0.3, length: 0.09 }),
    )
    knock(synth, { pitch: 165, after: 0.5, loud: 0.6, length: 0.16 })
  },
  /** Paper that catches the wind, and the string that hums. */
  kiteWeather(synth) {
    for (const after of beats(4, 0.24, 0.6)) {
      flap(synth, { pitch: vary(780, 0.1), loud: 0.34, after })
    }
    const hum = { after: 0.2, attack: 0.12, length: 0.5, loud: 0.15 }
    tone(synth, { from: 392, to: 587, ...hum })
  },
}

const POWERS: Readonly<Record<string, (synth: Synth) => void>> = {
  "nightPorter shut"(synth) {
    knock(synth, { pitch: 118, loud: 0.62, length: 0.16 })
    creak(synth, { from: 147, to: 131, attack: 0.02, length: 0.06, loud: 0.26 })
  },
  "nightPorter struck"(synth) {
    for (const after of [0, 0.08]) {
      knock(synth, { pitch: 147, loud: 0.62, after, length: 0.12 })
    }
  },
  /** It takes the room with it. */
  "nightPorter flung"(synth) {
    thump(synth, 50, 0.72, 0.3, 0.5)
    creak(synth, { from: 131, to: 262, attack: 0.02, length: 0.1, loud: 0.42 })
    noise(synth, {
      from: 420,
      to: 1300,
      attack: 0.04,
      length: 0.24,
      loud: 0.42,
    })
  },
  "latePost feather"(synth) {
    flick(synth, { pitch: 1100, loud: 0.42 })
    tone(synth, {
      from: vary(587, 0.06),
      attack: 0.003,
      length: 0.1,
      loud: 0.13,
    })
  },
  "latePost full"(synth) {
    beats(5, 0.15).forEach((after, i) =>
      flick(synth, { pitch: 900 + i * 160, loud: 0.34, after }),
    )
    bar(synth, { pitch: 1175, after: 0.17, length: 0.36, loud: 0.2 })
  },
  /** A whole bundle of letters is dropped. */
  "latePost lost"(synth) {
    thump(synth, 131, 0.3, 0.09, 0.1)
    for (const after of beats(8, 0.4, 0.8)) {
      flap(synth, { pitch: vary(900, 0.2), loud: 0.26, after, length: 0.05 })
    }
  },
  "sundayBell ready"(synth) {
    const hum = { attack: 0.3, length: 0.3, loud: 0.26 }
    tone(synth, { from: 147, ...hum })
    tone(synth, { from: 174, ...hum, loud: 0.13 })
    bar(synth, { pitch: 587, after: 0.28, length: 0.2, loud: 0.13 })
  },
  "sundayBell rings"(synth) {
    thump(synth, 52, 0.5, 0.3, 0.2)
    bell(synth, { pitch: pitchOf("D3"), length: 2.6, loud: 0.62 })
  },
  "lamplighter lamp": (synth) => SETS.lamplighter(synth),
  "lamplighter spark"(synth) {
    flick(synth, { pitch: 1500, loud: 0.3 })
    tone(synth, { from: 660, to: 990, length: 0.1, loud: 0.12 })
  },
  /** A flick of the thumb. */
  "lastFair throw"(synth) {
    bar(synth, { pitch: vary(1175, 0.05), length: 0.09, loud: 0.17 })
    flick(synth, { pitch: 900, loud: 0.26 })
  },
  /** Wood on wood. */
  "skittleAlley clack"(synth) {
    knock(synth, { pitch: vary(294, 0.08), loud: 0.6, length: 0.1 })
    knock(synth, { pitch: 392, loud: 0.26, after: 0.05, length: 0.08 })
  },
  /** All of them at once, and one that takes its time. */
  "skittleAlley strike"(synth) {
    thump(synth, 82, 0.5, 0.2, 0.2)
    for (const after of beats(7, 0.3, 0.8)) {
      knock(synth, { pitch: vary(330, 0.25), loud: 0.4, after, length: 0.09 })
    }
    bar(synth, { pitch: 1175, after: 0.34, length: 0.4, loud: 0.2 })
  },
  /** Something heavy and round has arrived. */
  "skittleAlley ball"(synth) {
    thump(synth, 65, 0.7, 0.2, 0.2)
    knock(synth, { pitch: 196, loud: 0.62, length: 0.14 })
  },
  /** A gust, and up. */
  "kiteWeather lift"(synth) {
    noise(synth, {
      from: 500,
      to: 1500,
      attack: 0.05,
      length: 0.16,
      loud: 0.3,
    })
    flap(synth, { pitch: 900, loud: 0.34 })
    tone(synth, { from: 587, to: 880, attack: 0.02, length: 0.16, loud: 0.15 })
  },
  /** It sees stars. */
  "sundayBell stun"(synth) {
    bar(synth, { pitch: vary(784, 0.03), length: 0.3, loud: 0.2 })
    bar(synth, { pitch: 1047, after: 0.07, length: 0.3, loud: 0.13 })
  },
  "skittleAlley stun"(synth) {
    knock(synth, { pitch: vary(262, 0.1), loud: 0.34, length: 0.1 })
  },
  /** One more stroke on the slate, and the ball has hit. */
  "skittleAlley afterDash"(synth) {
    thump(synth, 82, 0.6, 0.16, 0.2)
    knock(synth, { pitch: 392, loud: 0.5, length: 0.1 })
    bar(synth, { pitch: 1175, after: 0.05, length: 0.3, loud: 0.17 })
  },
  "kiteWeather gust"(synth) {
    noise(synth, { from: 500, to: 1100, attack: 0.02, length: 0.1, loud: 0.2 })
  },
  "smallHours burn"(synth) {
    noise(synth, { from: 900, to: 500, attack: 0.01, length: 0.07, loud: 0.13 })
  },
  /** A candle is put out. */
  "smallHours hush"(synth) {
    noise(synth, { from: 1100, to: 300, attack: 0.03, length: 0.3, loud: 0.26 })
  },
  "smallHours warm"(synth) {
    noise(synth, { from: 520, to: 420, attack: 0.05, length: 0.12, loud: 0.17 })
    tone(synth, { from: 262, to: 330, attack: 0.04, length: 0.16, loud: 0.13 })
  },
}

/** Three knocks of a hammer on metal, and then the piece rings as what it is made of. */
export const pieceMade = (whole: Synth, tier: number) => {
  const synth = softer(whole, 0.95 - tier * 0.06)
  ;[0, 0.13, 0.26].forEach((after, i) => {
    click(synth, { pitch: 620 + i * 90, loud: 0.5, length: 0.05, after })
    bar(synth, { pitch: 740 + i * 120, after, length: 0.12, loud: 0.2 })
  })
  const rings = later(synth, 0.44)
  thump(rings, 74, 0.45, 0.2, 0)
  TIER_NOTES[tier].forEach((note, i) => {
    const at = later(rings, i * 0.07)
    const pitch = pitchOf(note)
    glow(at, pitch, 0.3, 1 + tier * 0.15)
    bar(at, { pitch: pitch * 2, length: 0.6, loud: 0.14 })
  })
  tinkle(later(rings, 0.3), 5 + tier * 2, 0.05)
}

export const gearSounds = {
  /** A sheet comes down through the air, and its metal rings. */
  printLeft(whole: Synth, { tier }: Of<"printLeft">) {
    // More of them are to be richer, and not only louder.
    const synth = softer(whole, 0.8 - tier * 0.07)
    flap(synth, { pitch: 520, loud: 0.2 })
    TIER_NOTES[tier].forEach((note, i) => {
      const at = later(synth, i * 0.1)
      const pitch = pitchOf(note)
      const length = 0.7 + tier * 0.17
      glow(at, pitch, 0.26, length)
      bar(at, { pitch, length: length * 0.6, loud: 0.12 })
    })
    if (tier < STARLIGHT) return
    for (const note of ["D4", "F4", "A4"]) {
      const choir = { after: 0.6, attack: 0.6, hold: 0.3, length: 1.2 }
      const from = pitchOf(note)
      const wobble = { rate: 5, depth: from / 90 }
      const voice = { type: "triangle", from, wobble, loud: 0.09 } as const
      tone(synth, { ...voice, ...choir })
    }
  },
  printTaken(synth: Synth, { tier }: Of<"printTaken">) {
    // It is rolled up, the cap goes on the case, and then a light goes on.
    noise(synth, { from: 900, to: 2600, attack: 0.1, length: 0.2, loud: 0.26 })
    flap(synth, { pitch: 1100, loud: 0.3, after: 0.06 })
    click(synth, { pitch: 420, loud: 0.42, length: 0.05, after: 0.2 })
    const pitch = rising(tier + 1) / 2
    for (const [i, by] of [1, 1.5, 2].entries()) {
      glow(later(synth, 0.24 + i * 0.09), pitch * by, 0.2, 0.7)
    }
    bar(synth, { pitch, after: 0.3, length: 0.5, loud: 0.2 })
    // The finer it is, the further up it goes on from there.
    TIER_NOTES[tier].forEach((note, i) => {
      const at = { after: 0.52 + i * 0.09, length: 0.5, loud: 0.13 }
      bar(synth, { pitch: pitchOf(note) * 2, ...at })
    })
  },
  setWoke(synth: Synth, { set, count }: Of<"setWoke">) {
    SETS[set]?.(synth)
    const notes = ["D4", "F4", "A4", "D5", "A5"].slice(0, count + 1)
    chimes(later(synth, 0.26), notes, 0.09, 0.2, 1)
    if (count > 2) tinkle(later(synth, 0.6), 6, 0.05)
  },
  power(synth: Synth, { set, what }: Of<"power">) {
    POWERS[`${set} ${what}`]?.(synth)
  },
}
