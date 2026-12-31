import type { HeroName } from "@/src/sim/heroes"
import {
  breath,
  click,
  creak,
  flap,
  flick,
  gulp,
  knock,
  thump,
} from "../materials"
import { bar, bell, noise, type Synth, tone, vary } from "../synth"

/*
 * How heroes sound as they swing what they set out with, and as they dash, if not as
 * all do. It is heard thousands of times: so it is short, soft, and never quite the
 * same. `at` is when it can hit, and `stage` counts the blows of a style in a row.
 */

type Swing = (
  synth: Synth,
  blow: Readonly<{ at: number; stage: number; heft: number }>,
) => void

const rush = (
  synth: Synth,
  from: number,
  to: number,
  at: number,
  loud: number,
  length = 0.12,
) => {
  const attack = Math.min(0.05, at)
  const shape = { after: at - attack, attack, length, loud, q: 1.5 }
  noise(synth, { from: vary(from, 0.1), to: vary(to, 0.1), ...shape })
}

export const swings: Partial<Record<HeroName, Swing>> = {
  /** One, two, and the third has all of the bell behind it. */
  bellguard(synth, { at, stage }) {
    const isLast = stage >= 3
    const [from, to] = stage === 2 ? [900, 1700] : [1600, 760]
    rush(
      synth,
      isLast ? 1050 : from,
      isLast ? 420 : to,
      at,
      isLast ? 0.62 : 0.42,
    )
    if (!isLast) return
    const hum = { after: at, length: 0.5, loud: 0.12 }
    bell(synth, { pitch: vary(294, 0.01), ...hum })
    tone(synth, { from: 110, to: 73, length: 0.2, loud: 0.42, after: at })
  },
  /** A thin blade: its tip whistles. An answer rings as well. */
  grandmother(synth, { at, stage }) {
    rush(synth, 1500, 2500, at, 0.3, 0.07)
    knock(synth, { pitch: 240, loud: 0.14, after: at + 0.02 })
    if (stage < 2) return
    tone(synth, { from: 1175, to: 1760, after: at, length: 0.16, loud: 0.09 })
  },
  /** Small stabs, with a flutter to them. */
  magpie(synth, { at }) {
    rush(synth, 1900, 2600, at, 0.24, 0.045)
    flap(synth, { pitch: 900, loud: 0.22, after: at + 0.03, length: 0.04 })
  },
  /** Stone, and all of him behind it. */
  miller(synth, { at, heft }) {
    rush(synth, 520, 240, at, 0.62, 0.2)
    const belly = { after: at, attack: 0.05, length: 0.18 + heft * 0.1 }
    tone(synth, { from: vary(98, 0.05), to: 62, loud: 0.62, ...belly })
    creak(synth, { from: 110, to: 150, attack: 0.06, length: 0.07, loud: 0.26 })
  },
  /** An oar takes the air like water. */
  angler(synth, { at }) {
    rush(synth, 420, 1000, at, 0.5, 0.17)
    gulp(synth, { from: 150, to: 240, after: at + 0.04, loud: 0.26 })
  },
  /** Light, and a little sticky. */
  beekeeper(synth, { at }) {
    rush(synth, 1150, 1500, at, 0.32, 0.08)
    const hum = { after: at, attack: 0.02, length: 0.1, loud: 0.13 }
    tone(synth, {
      type: "sawtooth",
      from: vary(330),
      to: 440,
      cutoff: 900,
      ...hum,
    })
  },
  /** A key as long as an arm: brass, and its ring rattles. */
  doorward(synth, { at }) {
    rush(synth, 900, 460, at, 0.46, 0.14)
    bar(synth, { pitch: vary(494, 0.03), after: at, length: 0.09, loud: 0.13 })
    bar(synth, {
      pitch: vary(622, 0.03),
      after: at + 0.05,
      length: 0.06,
      loud: 0.09,
    })
  },
  /** A shove of a lance as long as a room. */
  warhorse(synth, { at }) {
    rush(synth, 620, 1250, at, 0.46, 0.13)
    knock(synth, { pitch: 165, loud: 0.34, after: at + 0.03 })
  },
}

/**
 * What a hero's own weapon is made of, as it meets a foe. It lies on top of the blow
 * itself, which has the weight.
 */
export const hits: Partial<Record<HeroName, (synth: Synth) => void>> = {
  // Bronze.
  bellguard: (synth) =>
    bell(synth, { pitch: vary(330), length: 0.2, loud: 0.3 }),
  // A thimble's worth of steel.
  grandmother(synth) {
    flick(synth, { pitch: 1700, loud: 0.42 })
    bar(synth, { pitch: vary(784), length: 0.1, loud: 0.2 })
  },
  // A beak would have done as well.
  magpie(synth) {
    knock(synth, { pitch: 520, loud: 0.42, length: 0.04 })
    bar(synth, { pitch: vary(1175), length: 0.07, loud: 0.13 })
  },
  // Stone, and a cloud of flour.
  miller(synth) {
    thump(synth, vary(56), 0.76, 0.24, 0.2)
    noise(synth, {
      from: 900,
      to: 420,
      attack: 0.03,
      length: 0.2,
      loud: 0.34,
      q: 0.6,
    })
  },
  // Wet wood.
  angler(synth) {
    knock(synth, { pitch: 220, loud: 0.62, length: 0.1 })
    gulp(synth, { from: 262, to: 494, after: 0.05, loud: 0.26 })
  },
  // It comes off again only slowly.
  beekeeper(synth) {
    knock(synth, { pitch: 294, loud: 0.42 })
    gulp(synth, { from: 392, to: 220, after: 0.04, length: 0.14, loud: 0.34 })
  },
  doorward(synth) {
    bar(synth, { pitch: vary(392), length: 0.2, loud: 0.42 })
    click(synth, { pitch: 294, loud: 0.34, after: 0.02, length: 0.05 })
  },
  // Ash wood, that would like to split.
  warhorse(synth) {
    knock(synth, { pitch: 165, loud: 0.72, length: 0.13 })
    flick(synth, { pitch: 1100, loud: 0.42, after: 0.02 })
  },
}

export const dashes: Partial<Record<HeroName, (synth: Synth) => void>> = {
  bellguard(synth) {
    noise(synth, {
      from: 420,
      to: 1100,
      attack: 0.05,
      length: 0.22,
      loud: 0.46,
      q: 1,
    })
    bell(synth, { pitch: vary(220, 0.02), length: 0.3, loud: 0.17, bent: 0.02 })
  },
  /** Two quick steps back, and a skirt. */
  grandmother(synth) {
    flap(synth, { pitch: 1300, loud: 0.46, length: 0.12 })
    for (const after of [0.01, 0.075]) {
      knock(synth, { pitch: 330, loud: 0.26, after, length: 0.04 })
    }
  },
  magpie(synth) {
    for (const [i, after] of [0, 0.045, 0.09].entries()) {
      flap(synth, { pitch: 1100 + i * 260, loud: 0.42, after, length: 0.05 })
    }
  },
  /** He doesn't dash. He rolls. */
  miller(synth) {
    for (const after of [0, 0.09, 0.17, 0.24]) {
      const from = vary(105, 0.08)
      tone(synth, { from, to: from * 0.7, after, length: 0.09, loud: 0.76 })
    }
    noise(synth, {
      filter: "lowpass",
      from: 420,
      attack: 0.05,
      length: 0.3,
      loud: 0.76,
    })
  },
  /** A blink is told by the knack, so only a petal is left here. */
  foxglove: (synth) => flick(synth, { pitch: 1500, loud: 0.2 }),
  /** Boards on stone. */
  doorward(synth) {
    knock(synth, { pitch: 196, loud: 0.5 })
    noise(synth, { from: 420, to: 760, attack: 0.05, length: 0.26, loud: 0.42 })
  },
  beekeeper(synth) {
    breath(synth, {
      from: 700,
      to: 1900,
      attack: 0.04,
      length: 0.16,
      loud: 0.34,
    })
    const hum = { attack: 0.03, length: 0.18, loud: 0.17, cutoff: 1100 }
    tone(synth, { type: "sawtooth", from: vary(220), to: 392, ...hum })
  },
}
