import { REST, WINDUP } from "@/src/sim/foes/lonesole"
import {
  beats,
  breath,
  creak,
  flap,
  gulp,
  knock,
  pop,
  thump,
} from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** When each of these is heard, in seconds after its mood has begun. */
const at = (step: number) => step / 60
const { rocks, gapes, claps } = WINDUP

/** An old boot: it creaks back onto its heel, gapes, and claps its sole shut. */
export const lonesole: Partial<FoeVoice> = {
  windup(synth) {
    // It starts.
    gulp(synth, { from: 240, to: 420, loud: 0.22 })
    // Its toe goes up, one crease after the other.
    beats(4, at(gapes - rocks + 6), 1.2).forEach((after, i) => {
      const from = 165 + i * 48
      const turn = { after: at(rocks) + after, attack: 0.06, length: 0.07 }
      creak(synth, { from, to: from * 1.4, loud: 0.5, ...turn })
    })
    // It strains, and holds its breath.
    creak(synth, {
      from: 330,
      to: 392,
      after: at(gapes + 8),
      attack: at(claps - gapes - 14),
      length: 0.04,
      loud: 0.34,
    })
    // The last sign: its sole claps shut.
    const shuts = at(claps + 1)
    knock(synth, { pitch: 196, after: shuts, loud: 0.5, length: 0.1 })
    flap(synth, { pitch: 1300, after: shuts, loud: 0.4, length: 0.07 })
  },
  strike(synth) {
    // All of it goes up, and whistles down.
    noise(synth, { from: 420, to: 1500, attack: 0.06, length: 0.2, loud: 0.3 })
    const falls = { after: 0.26, attack: 0.06, length: 0.26 }
    tone(synth, { from: 880, to: 294, loud: 0.17, ...falls })
  },
  rest(synth) {
    // The sole lands flat, with all of the leather in it.
    noise(synth, { from: 900, q: 0.6, attack: 0.002, length: 0.07, loud: 0.5 })
    thump(synth, 64, 0.52, 0.2, 0.2)
    // It tugs at it, twice, and sighs each time. Then it comes off.
    for (const step of REST.tugs) {
      const pulls = { after: at(step), attack: 0.16, length: 0.06 }
      creak(synth, { from: 175, to: 290, loud: 0.26, ...pulls })
      const sighs = { after: at(step + 17), attack: 0.05, length: 0.16 }
      breath(synth, { from: 900, to: 420, loud: 0.13, ...sighs })
    }
    pop(synth, { pitch: 262, after: at(REST.tears + 2), loud: 0.24 })
  },
  hit(synth) {
    noise(synth, { from: vary(620, 0.1), q: 0.8, length: 0.08, loud: 0.46 })
    creak(synth, { from: 300, to: 220, attack: 0.02, length: 0.07, loud: 0.2 })
  },
  fell(synth) {
    flap(synth, { pitch: 700, loud: 0.26, after: 0.2 })
    flap(synth, { pitch: 520, loud: 0.2, after: 0.36 })
  },
  antics: {
    /** On a friend. It says so. */
    treads(synth) {
      thump(synth, 96, 0.44, 0.12, 0.2)
      const ow = { after: 0.05, attack: 0.02, length: 0.14, loud: 0.17 }
      tone(synth, { type: "triangle", from: 640, to: 380, ...ow })
    },
  },
}
