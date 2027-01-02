import { OPENS } from "@/src/sim/foes/biter"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** In seconds after it has begun: as its covers are seen to snap open all the way. */
const SNAPS_AT = OPENS.snaps / STEPS_PER_SECOND
const OPENS_AT = OPENS.opens / STEPS_PER_SECOND

/** A book: covers that clap, old leather that creaks, and pages that riffle. */
export const biter: Partial<FoeVoice> = {
  windup(synth) {
    // It claps shut, and something large draws itself together.
    const clap = { length: 0.07 }
    noise(synth, { from: 1100, loud: 0.42, q: 0.8, ...clap })
    tone(synth, { type: "triangle", from: 260, to: 120, loud: 0.3, ...clap })
    const breath = { after: 0.14, attack: 0.16, length: 0.14, loud: 0.13 }
    noise(synth, { from: 420, to: 1100, q: 1.2, ...breath })
    // Its back creaks as it goes open, in two heaves.
    for (const [i, from] of [92, 122].entries()) {
      const creak = { after: OPENS_AT + i * 0.19, attack: 0.05, length: 0.12 }
      const wobble = { rate: 27, depth: 26 }
      const voice = { type: "sawtooth", cutoff: 1100, wobble } as const
      tone(synth, { from, to: from * 1.7, loud: 0.15, ...voice, ...creak })
    }
    // Its pages fan out, faster and faster.
    let after = OPENS_AT + 0.02
    for (let i = 0; i < 9; i += 1) {
      const from = 1300 + i * 170
      noise(synth, { from, after, length: 0.05, loud: 0.16 + i * 0.02, q: 2 })
      after += 0.085 - i * 0.006
    }
    // The last sign: a crack of its back, and its ribbon drawn taut.
    const snap = { after: SNAPS_AT, length: 0.06 }
    noise(synth, { from: 2100, loud: 0.5, q: 0.9, ...snap })
    const taut = { after: SNAPS_AT, attack: 0.008, length: 0.16, loud: 0.26 }
    tone(synth, { type: "triangle", from: 440, to: 990, ...taut })
  },
  strike(synth) {
    noise(synth, { from: 700, to: 3200, length: 0.24, loud: 0.3, q: 1.4 })
    // Pages in the wind.
    for (let i = 0; i < 4; i += 1) {
      const flaps = { after: 0.03 + i * 0.045, length: 0.03, loud: 0.16 }
      noise(synth, { from: 1900 - i * 220, q: 2, ...flaps })
    }
  },
  rest(synth, { attack }) {
    if (attack !== "stuck") {
      // It snaps shut on nothing.
      const snap = { length: 0.06 }
      noise(synth, { from: 1300, loud: 0.5, q: 0.8, ...snap })
      tone(synth, { type: "triangle", from: 330, to: 140, loud: 0.3, ...snap })
      return
    }
    // Its teeth are in the wall, and hum.
    const wobble = { rate: 23, depth: 22 }
    const twang = { length: 0.5, loud: 0.26, cutoff: 1500, wobble }
    tone(synth, { type: "triangle", from: 196, to: 165, ...twang })
  },
  hit(synth) {
    noise(synth, { from: vary(2400, 0.15), length: 0.11, loud: 0.34, q: 0.6 })
  },
  antics: {
    // Three gulps.
    dips(synth) {
      for (const [i, from] of [210, 180, 240].entries()) {
        const gulp = { after: i * 0.09, length: 0.07, loud: 0.26 }
        tone(synth, { from: vary(from), to: from * 2.4, ...gulp })
      }
    },
  },
}
