import {
  SOCK_FULL,
  SOCK_LAST_SIGN,
  SOCK_STARTS,
  SOCK_WINDUP,
} from "@/src/sim/foes/sockdolager"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, breath, flap, flick, gulp, pop, squeak } from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const HELD_AT = SOCK_FULL / STEPS_PER_SECOND
const LAST_SIGN_AT = (SOCK_WINDUP - SOCK_LAST_SIGN) / STEPS_PER_SECOND
/** When each gulp of it is seen. */
const GULPS = [0, 1, 2].map(
  (i) => SOCK_STARTS / STEPS_PER_SECOND + 0.11 + i * 0.19,
)

/** A windsock: it takes three gulps, much too deep, and then all the roofs hear it. */
export const sockdolager: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // It flaps about a little.
    if (beat % 4 !== 2) return
    for (const after of [0, 0.17, 0.42]) {
      flap(synth, { pitch: 420, loud: 0.12, after, length: 0.1 })
    }
  },
  windup(synth) {
    // All of its cloth is stiff at once.
    flap(synth, { pitch: 760, loud: 0.3, length: 0.05 })
    // Three gulps, each deeper than the last, and each goes down its neck.
    for (const [i, after] of GULPS.entries()) {
      const more = i * 0.07
      breath(synth, {
        from: 260 + i * 60,
        to: 1300 + i * 250,
        after: after - 0.12,
        attack: 0.13,
        length: 0.05,
        loud: 0.32 + more,
      })
      gulp(synth, {
        from: 300 - i * 45,
        to: 120 - i * 15,
        after: after + 0.03,
        loud: 0.24 + more,
      })
    }
    // It is shut, and its seams are tight.
    for (const [i, after] of beats(4, 0.26).entries()) {
      const from = 420 + i * 45
      const seam = { after: HELD_AT + after, length: 0.06, loud: 0.1 }
      squeak(synth, { from, to: from * 1.2, ...seam })
    }
    // The last sign: its eyes fly open.
    const eyes = { after: LAST_SIGN_AT, attack: 0.01, length: 0.12 }
    squeak(synth, { from: 620, to: 1180, loud: 0.24, ...eyes })
  },
  strike(synth) {
    // All of it at once, as when a bung flies out.
    pop(synth, { pitch: 190, loud: 0.4 })
    // It howls around the chimneys for as long as it blows.
    const howl = { attack: 0.3, hold: 1.7, length: 0.6 }
    noise(synth, { from: 480, to: 760, q: 2.2, loud: 0.34, ...howl })
    noise(synth, { from: 1300, to: 900, q: 0.7, loud: 0.13, ...howl })
    const wobble = { rate: 1.7, depth: 38 }
    tone(synth, { from: 392, to: 440, wobble, loud: 0.06, ...howl })
    for (const after of beats(15, 2.2)) {
      flap(synth, { pitch: 640, loud: 0.13, after, length: 0.07 })
    }
  },
  rest(synth, { attack }) {
    if (attack === "empty") return
    breath(synth, { from: 700, to: 260, attack: 0.05, length: 0.4, loud: 0.2 })
  },
  hit(synth) {
    flap(synth, { pitch: 700, loud: 0.42, length: 0.1 })
    tone(synth, { from: vary(262, 0.05), to: 175, length: 0.1, loud: 0.22 })
  },
  fell(synth) {
    const sigh = { attack: 0.03, length: 0.55, loud: 0.2 }
    squeak(synth, { from: 660, to: 165, ...sigh })
  },
  antics: {
    /** As from a balloon that nobody has tied up. */
    bursts(synth) {
      const wobble = { rate: 38, depth: 70 }
      const raspberry = { attack: 0.01, hold: 0.35, length: 0.35, loud: 0.17 }
      tone(synth, {
        type: "sawtooth",
        from: 620,
        to: 150,
        cutoff: 1500,
        wobble,
        ...raspberry,
      })
      noise(synth, { from: 1700, to: 420, q: 0.8, ...raspberry, loud: 0.34 })
      for (const after of beats(9, 0.6)) {
        flick(synth, { pitch: 1100, loud: 0.14, after })
      }
    },
  },
}
