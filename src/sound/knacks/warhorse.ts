import { bar, later, noise, tone, vary } from "../synth"
import type { Synth } from "../synth"
import type { KnackSounds } from "./sounds"

/** One hoof on stone. */
const hoof = (synth: Synth, loud: number) => {
  const from = vary(210, 0.08)
  tone(synth, { from, to: from * 0.5, length: 0.07, loud, attack: 0.002 })
  noise(synth, { from: vary(1500, 0.1), length: 0.03, loud: loud * 0.5, q: 2 })
}
/** Hooves that come down one after the other. */
const hooves = (synth: Synth, after: readonly number[], loud: number) => {
  for (const seconds of after) hoof(later(synth, seconds), loud)
}

/** A neigh: it goes up, shivers, and comes down again. */
const neigh = (synth: Synth, pitch: number, loud: number) => {
  const wobble = { rate: 17, depth: pitch * 0.09 }
  const shape = { type: "sawtooth", cutoff: 2400, wobble } as const
  tone(synth, { ...shape, from: pitch, to: pitch * 1.7, length: 0.16, loud })
  tone(later(synth, 0.13), {
    ...shape,
    from: pitch * 1.7,
    to: pitch * 0.8,
    length: 0.34,
    loud,
  })
}

export const warhorse: KnackSounds = {
  gallop: (synth) => hooves(synth, [0, 0.07, 0.14, 0.3, 0.37, 0.44], 0.3),
  ride(synth) {
    hoof(synth, 0.35)
    bar(synth, { pitch: vary(620, 0.03), length: 0.35, loud: 0.2 })
  },
  // The whole horse is behind it: a thud deep down, the wood, and the iron at its tip.
  joust(synth) {
    tone(synth, { from: 150, to: 46, length: 0.3, loud: 0.5, attack: 0.002 })
    noise(synth, { from: 1500, to: 220, length: 0.16, loud: 0.34, q: 0.8 })
    bar(later(synth, 0.02), { pitch: vary(370, 0.03), length: 0.45, loud: 0.2 })
    hooves(synth, [0.12, 0.19], 0.24)
  },
  // The lance rings, and it is heard that nothing stops it now.
  fullTilt(synth) {
    bar(synth, { pitch: 830, length: 0.6, loud: 0.17 })
    bar(later(synth, 0.07), { pitch: 1245, length: 0.7, loud: 0.13 })
    neigh(synth, 520, 0.1)
  },
  rear: (synth) => neigh(synth, vary(430), 0.13),
  wheel(synth) {
    noise(synth, { from: 1500, to: 900, length: 0.17, loud: 0.26, q: 1.4 })
    hooves(synth, [0.1, 0.16], 0.28)
  },
  // Iron on stone, for as long as it takes.
  skid(synth) {
    noise(synth, { from: 1700, to: 800, length: 0.3, loud: 0.2, q: 2.2 })
    hoof(later(synth, 0.05), 0.2)
  },
  // It stamps with its forehooves, and draws breath.
  turn(synth) {
    noise(synth, { from: 420, to: 1300, length: 0.16, loud: 0.24, q: 1.1 })
    hooves(synth, [0, 0.06], 0.3)
  },
  // Two hooves on whoever is under it.
  trample(synth) {
    noise(synth, { from: 700, to: 160, length: 0.12, loud: 0.34, q: 0.8 })
    hooves(synth, [0, 0.05], 0.42)
  },
  // All four dig in, and a breath later the floor has it.
  digIn(synth) {
    noise(synth, { from: 2100, to: 700, length: 0.12, loud: 0.26, q: 1.8 })
    neigh(synth, 600, 0.08)
  },
  stamp(synth) {
    tone(synth, { from: 130, to: 42, length: 0.34, loud: 0.5, attack: 0.002 })
    noise(synth, { from: 900, to: 140, length: 0.22, loud: 0.36, q: 0.7 })
    hooves(synth, [0, 0.02, 0.05, 0.07], 0.42)
    bar(later(synth, 0.03), { pitch: 415, length: 0.5, loud: 0.12 })
  },
  // Two hollow heads, one a little behind the other, and what rings in them.
  headsTogether(synth) {
    tone(synth, { from: 260, to: 120, length: 0.14, loud: 0.45, attack: 0.002 })
    noise(synth, { from: 1300, to: 420, length: 0.08, loud: 0.34, q: 1 })
    const second = later(synth, 0.05)
    tone(second, { from: 350, to: 160, length: 0.16, loud: 0.4, attack: 0.002 })
    bar(second, { pitch: 523, length: 0.5, loud: 0.16 })
    bar(later(synth, 0.11), { pitch: 554, length: 0.6, loud: 0.12 })
  },
  // A snort, and iron that rings.
  nearMiss(synth) {
    bar(synth, { pitch: vary(740, 0.02), length: 0.35, loud: 0.2 })
    noise(synth, { from: 600, to: 1500, length: 0.1, loud: 0.16, q: 1 })
  },
  off(synth) {
    bar(synth, { pitch: vary(300, 0.04), length: 0.2, loud: 0.26 })
    hooves(synth, [0.05, 0.12, 0.19], 0.3)
  },
  // A snort, and two hooves.
  shy(synth) {
    noise(synth, { from: 900, to: 380, length: 0.14, loud: 0.26, q: 0.9 })
    hooves(synth, [0.05, 0.1], 0.32)
  },
  shoe: (synth) =>
    bar(synth, { pitch: vary(980, 0.02), length: 0.3, loud: 0.16 }),
  stumble(synth) {
    neigh(synth, 340, 0.1)
    hooves(synth, [0, 0.09, 0.15, 0.27], 0.34)
  },
  noShoe: (synth) => hooves(synth, [0, 0.07], 0.42),
}
