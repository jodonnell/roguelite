import { ATTACKS, LAST_SIGN } from "@/src/sim/foes/insomniarchAttacks"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  beats,
  breath,
  click,
  creak,
  jingle,
  knock,
  mumble,
  squeak,
  thump,
} from "../materials"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

type Sounds = Readonly<Record<string, (synth: Synth) => void>>

/** Bare feet on boards, which try to be quiet. */
const pads = (synth: Synth, count: number, seconds: number, loud: number) => {
  for (const after of beats(count, seconds)) {
    thump(later(synth, after), 88, loud, 0.07)
  }
}

/** One sheep, which would rather not. */
const bleat = (synth: Synth, pitch: number, after: number, loud: number) => {
  for (const [i, late] of [0, 0.055, 0.11, 0.165].entries()) {
    const shape = { after: after + late, attack: 0.01, length: 0.05, loud }
    const from = pitch * (i % 2 ? 0.93 : 1)
    tone(synth, { type: "sawtooth", from, to: from, ...shape, cutoff: 1500 })
  }
}

/** He pricks up his ears: every warning of his begins with that. */
const hears = (synth: Synth) => {
  squeak(synth, { from: 440, to: 659, length: 0.09, loud: 0.16 })
  breath(synth, { from: 700, to: 1500, length: 0.1, loud: 0.16 })
}
/** And each ends with the same sign, as long before the blow: a gasp, and the bell of his cap. */
const gasps = (synth: Synth) => {
  bell(synth, { pitch: 1319, length: 0.16, loud: 0.2 })
  const gasp = { attack: 0.1, length: 0.04, loud: 0.34, q: 2 }
  noise(synth, { from: 500, to: 2100, ...gasp })
}
/** His mantle is flung open. */
const billows = (synth: Synth, after: number, loud = 0.3) =>
  noise(synth, { from: 260, to: 620, after, attack: 0.1, length: 0.16, loud })

/**
 * Between those two, each of his attacks has a warning of its own, to be known by ear. What is
 * heard goes with what he does: the seconds are those of `insomniarchActs.ts`.
 */
const WINDUPS: Sounds = {
  /** He groans under the brass cone, heaves it up, and it hums as it hangs there. */
  snuff(synth) {
    creak(synth, { from: 120, to: 90, after: 0.14, length: 0.2, loud: 0.3 })
    billows(synth, 0.4)
    const there = later(synth, 0.42)
    bell(there, { pitch: 392, length: 0.6, loud: 0.18, bent: 0.01 })
    const hum = { attack: 0.5, length: 0.16, loud: 0.26 }
    tone(there, { type: "triangle", from: 196, to: 392, ...hum })
    noise(there, { from: 400, to: 1300, q: 5, ...hum, loud: 0.28 })
  },
  /** The pole is drawn back over the floor, and the wood groans as he winds himself up. */
  crook(synth) {
    for (const after of [0.14, 0.26, 0.38]) {
      const scrape = { after, attack: 0.03, length: 0.1, loud: 0.34, q: 3 }
      noise(synth, { from: 1000 - after * 1200, to: 380, ...scrape })
    }
    const wood = { after: 0.5, attack: 0.3, length: 0.14, loud: 0.3 }
    creak(synth, { from: 120, to: 220, ...wood })
  },
  /** He hugs himself, and then opens his arms with a yawn, and two sheep answer. */
  sheep(synth) {
    const yawn = { after: 0.16, attack: 0.16, length: 0.4, cutoff: 900 }
    tone(synth, { type: "sawtooth", from: 262, to: 131, loud: 0.28, ...yawn })
    billows(synth, 0.42, 0.2)
    bleat(synth, 392, 0.46, 0.2)
    bleat(synth, 466, 0.64, 0.2)
  },
  /** He winds one up, tooth by tooth, until its spring can't go any further. */
  clocks(synth) {
    for (const [i, start] of [0.3, 0.52, 0.72].entries()) {
      for (const after of beats(5, 0.15)) {
        const pitch = 900 + i * 260
        click(synth, { pitch, after: start + after, loud: 0.3 })
      }
    }
    const spring = { after: 0.66, attack: 0.24, length: 0.06, loud: 0.2 }
    tone(synth, { from: 330, to: 660, ...spring })
  },
  /** He is asleep on his feet: a long yawn that goes up, and boards that give way. */
  topple(synth) {
    const yawn = { after: 0.12, attack: 0.56, length: 0.4, cutoff: 1000 }
    tone(synth, { type: "sawtooth", from: 147, to: 294, loud: 0.3, ...yawn })
    for (const after of [0.3, 0.62, 0.92])
      creak(synth, { from: 150, to: 230, after, length: 0.18, loud: 0.26 })
  },
}
const signOf = (attack: string) =>
  (ATTACKS[attack].windupSteps - LAST_SIGN) / STEPS_PER_SECOND

const STRIKES: Sounds = {
  snuff(synth) {
    noise(synth, { from: 1300, to: 300, attack: 0.1, length: 0.06, loud: 0.34 })
    const there = later(synth, 0.15)
    thump(there, 74, 0.62, 0.3)
    bell(there, { pitch: 196, length: 0.9, loud: 0.3, bent: 0.012 })
    // It is stuck, and he tugs at it twice.
    for (const after of [0.4, 0.6])
      squeak(synth, { from: 294, to: 392, after, length: 0.1, loud: 0.14 })
  },
  crook(synth) {
    noise(synth, { from: 300, to: 1200, attack: 0.08, length: 0.3, loud: 0.42 })
    bar(later(synth, 0.3), { pitch: 262, length: 0.2, loud: 0.24 })
  },
  sheep: (synth) => bleat(synth, 440, 0, 0.16),
  clocks(synth) {
    noise(synth, { from: 500, to: 1500, attack: 0.03, length: 0.16, loud: 0.3 })
    jingle(synth, 4, 0.14, 0.05)
  },
  topple: (synth) =>
    noise(synth, { from: 300, to: 900, attack: 0.16, length: 0.08, loud: 0.4 }),
}

const ANTICS: Sounds = {
  /** Somebody has opened a door. At this time of night. */
  wakes(synth) {
    squeak(synth, { from: 220, to: 660, length: 0.3, loud: 0.3 })
    mumble(synth, { pitch: 196, syllables: 4, loud: 0.3, cutoff: 1100 })
    thump(later(synth, 0.3), 70, 0.5)
  },
  yawns(synth) {
    const yawn = { attack: 0.2, length: 0.4, loud: 0.2, cutoff: 800 }
    tone(synth, { type: "sawtooth", from: 220, to: 110, ...yawn })
    breath(synth, { from: 600, to: 260, after: 0.3, length: 0.4, loud: 0.2 })
  },
  /** He counts, and each is deeper than the one before. */
  one(synth) {
    bleat(synth, 466, 0, 0.16)
    mumble(synth, { pitch: 165, syllables: 1, loud: 0.3, cutoff: 900 })
    bell(synth, { pitch: 659, length: 0.9, loud: 0.2 })
  },
  two(synth) {
    bleat(synth, 415, 0, 0.16)
    mumble(synth, { pitch: 139, syllables: 1, loud: 0.3, cutoff: 800 })
    bell(synth, { pitch: 587, length: 1.1, loud: 0.22 })
  },
  /** All of him, on the boards. */
  falls(synth) {
    thump(synth, 58, 0.8, 0.4)
    knock(synth, { pitch: 110, after: 0.05, loud: 0.3 })
    // And there he sleeps, for a moment.
    const snore = { after: 0.55, attack: 0.3, length: 0.2, cutoff: 460 }
    tone(synth, { type: "sawtooth", from: 78, to: 98, loud: 0.2, ...snore })
    bell(synth, {
      pitch: 196,
      after: 0.08,
      length: 0.8,
      loud: 0.24,
      bent: 0.03,
    })
  },
  /** All of it goes in at the wide end. */
  deafened(synth) {
    bell(synth, { pitch: 587, length: 1.6, loud: 0.36, bent: 0.03 })
    bell(synth, { pitch: 622, length: 1.4, loud: 0.22, bent: 0.02 })
    squeak(synth, { from: 988, to: 330, after: 0.05, length: 0.3, loud: 0.3 })
  },
  /** A snore, at last. */
  dozes(synth) {
    const snore = { attack: 0.34, length: 0.22, loud: 0.22, cutoff: 460 }
    tone(synth, { type: "sawtooth", from: 78, to: 98, ...snore })
    breath(synth, { from: 620, to: 260, after: 0.66, length: 0.5, loud: 0.22 })
    bell(synth, { pitch: 523, after: 0.1, length: 1.4, loud: 0.12 })
  },
  cracks(synth) {
    bell(synth, { pitch: 294, length: 0.8, loud: 0.3, bent: 0.05 })
    jingle(synth, 6, 0.2, 0.07)
    mumble(synth, { pitch: 247, syllables: 3, loud: 0.24, cutoff: 1300 })
  },
  /** It goes off, and hears nobody else, and nobody else is heard. */
  rings(synth) {
    for (const after of beats(16, 1.3)) {
      const pitch = after * 100 - Math.floor(after * 100) > 0.5 ? 1175 : 1319
      bell(synth, { pitch, after, length: 0.09, loud: 0.15 })
      click(synth, { pitch: 1900, after, loud: 0.1 })
    }
  },
}

/** The boss: an old king who hasn't slept for three hundred years, and hears a pin. */
export const insomniarch: Partial<FoeVoice> = {
  windup(synth, attack) {
    if (!(attack in WINDUPS)) return
    hears(synth)
    WINDUPS[attack](synth)
    gasps(later(synth, signOf(attack)))
  },
  strike: (synth, attack) => STRIKES[attack]?.(synth),
  antics: ANTICS,
  hit(synth) {
    thump(synth, vary(132, 0.06), 0.3, 0.12)
    noise(synth, { from: 700, to: 300, length: 0.08, loud: 0.16 })
  },
  /** A music box that was wound up for him once, and gets to its end at last. */
  fell(synth) {
    pads(synth, 2, 0.4, 0.5)
    for (const [i, pitch] of [784, 659, 587, 523, 392].entries()) {
      const after = 0.6 + i * 0.3 + i * i * 0.05
      bell(synth, { pitch, after, length: 1.6, loud: 0.17 })
    }
    knock(synth, { pitch: 196, after: 3, loud: 0.14 })
  },
}
