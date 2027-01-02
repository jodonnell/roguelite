import {
  LAST_SIGN,
  OPENS_BY,
  REST_STEPS,
  IN_STEPS,
  STARTS,
  WINDUP_STEPS,
} from "@/src/sim/foes/omnibus"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, breath, click, creak, flap, flick, thump } from "../materials"
import { later, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const seconds = (steps: number) => steps / STEPS_PER_SECOND
const OPENS_AT = seconds(STARTS)
const IS_OPEN = seconds(OPENS_BY)
const LAST_AT = seconds(WINDUP_STEPS - LAST_SIGN)
const PAGES = 6
const PULLS = 3

/** A heap of fat books: its strap bursts, its pages go up one by one, and it claps shut. */
export const omnibus: Partial<FoeVoice> = {
  windup(synth) {
    // The buckle.
    click(synth, { pitch: 980, loud: 0.5, after: 0.05 })
    tone(synth, { from: 1900, to: 1500, after: 0.06, length: 0.2, loud: 0.12 })
    // Its cover goes up on one long hinge.
    const opening = IS_OPEN - OPENS_AT
    const hinge = { attack: opening * 0.8, length: opening * 0.3 }
    creak(synth, { from: 88, to: 170, loud: 0.5, after: OPENS_AT, ...hinge })
    beats(PAGES, opening, 0.8).forEach((at, i) => {
      const after = OPENS_AT + 0.08 + at
      flap(synth, { pitch: 620 + i * 130, loud: 0.34, after })
    })
    // They rattle while it holds its breath.
    const held = LAST_AT - IS_OPEN
    beats(9, held, 1.3).forEach((at, i) => {
      const rattle = { pitch: 1300 + i * 90, after: IS_OPEN + at }
      flick(synth, { ...rattle, loud: 0.2 + i * 0.02 })
    })
    const throat = { after: IS_OPEN, attack: held, length: 0.06, cutoff: 800 }
    const wobble = { rate: 24, depth: 22 }
    tone(synth, {
      type: "sawtooth",
      from: 96,
      to: 190,
      loud: 0.16,
      wobble,
      ...throat,
    })
    // The last sign: all of them clap together at once, and it draws in air.
    flap(synth, { pitch: 1500, loud: 0.6, after: LAST_AT, length: 0.06 })
    click(synth, { pitch: 420, loud: 0.34, after: LAST_AT + 0.015 })
    const air = { from: 500, to: 1500, attack: 0.1, length: 0.05 }
    breath(synth, { ...air, loud: 0.3, after: LAST_AT + 0.05 })
  },
  strike(synth) {
    noise(synth, { from: 500, to: 1900, length: 0.11, loud: 0.34, q: 1 })
    // Its covers clap, and its chin comes down.
    const clap = { after: 0.1, length: 0.09 }
    noise(synth, { from: 1100, loud: 0.6, q: 0.7, ...clap })
    tone(synth, { from: 240, to: 58, loud: 0.5, after: 0.1, length: 0.16 })
  },
  rest(synth, { attack }) {
    if (attack) return
    // What is stretched between its books wheezes as a squeeze box does.
    const wheeze = { type: "sawtooth", cutoff: 900, attack: 0.12 } as const
    for (const [i, pitch] of [196, 174].entries()) {
      const shape = { ...wheeze, after: 0.25 + i * 0.36, length: 0.2 }
      tone(synth, { from: pitch, to: pitch * 0.92, loud: 0.06, ...shape })
      tone(synth, { from: pitch * 1.5, to: pitch * 1.4, loud: 0.04, ...shape })
    }
    // Then it hauls itself in, and that is hard work.
    const from = seconds(REST_STEPS - IN_STEPS)
    for (let i = 0; i < PULLS; i += 1) {
      const after = from + (i * seconds(IN_STEPS)) / PULLS
      const pull = { from: 120 + i * 24, to: 170 + i * 34, loud: 0.22 }
      creak(synth, { ...pull, after, attack: 0.05, length: 0.08 })
    }
    thump(later(synth, from + seconds(IN_STEPS) - 0.03), 90, 0.2)
  },
  hit(synth) {
    noise(synth, { from: vary(1000, 0.12), length: 0.13, loud: 0.3, q: 0.6 })
  },
  fell(synth) {
    // The spine cracks, and its parts flutter out one after the other.
    const crack = { type: "square", length: 0.05, loud: 0.2 } as const
    tone(synth, { from: 520, to: 160, cutoff: 1800, ...crack })
    for (let i = 0; i < 9; i += 1) {
      const from = vary(1900 - i * 90, 0.15)
      const page = { after: 0.07 + i * 0.05, length: 0.05, q: 1.4 }
      noise(synth, { from, loud: 0.17 - i * 0.011, ...page })
    }
  },
}
