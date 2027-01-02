import { breath, creak, flap, pop, squeak, thump } from "../materials"
import { noise, type Synth, tone, vary } from "../synth"
import { FALLS_FOR, WINDUP } from "@/src/sim/foes/hushpuppet"
import type { FoeVoice } from "./voice"

/** Air between a finger and two lips. */
const shh = (synth: Synth, length: number, loud: number, after = 0) =>
  noise(synth, {
    from: 3400,
    to: 2500,
    attack: 0.05,
    length,
    loud,
    after,
    q: 0.9,
  })

/** When it comes to this in its wind-up, in seconds. */
const at = (part: keyof typeof WINDUP) => WINDUP[part] / 60

/** A glove that wants silence: it gasps, makes a fist, and breathes in, and in. */
export const hushpuppet: Partial<FoeVoice> = {
  windup(synth) {
    // All of its fingers fly out.
    breath(synth, {
      from: 1100,
      to: 2100,
      attack: 0.05,
      length: 0.07,
      loud: 0.3,
    })
    flap(synth, { pitch: 900, loud: 0.3, length: 0.08 })
    creak(synth, {
      from: 190,
      to: 120,
      after: at("fist"),
      attack: 0.14,
      length: 0.12,
      loud: 0.32,
    })
    flap(synth, { pitch: 640, loud: 0.34, length: 0.12, after: at("rises") })
    // And then there is all the air that it can hold.
    breath(synth, {
      from: 420,
      to: 2300,
      after: at("rises") + 0.06,
      attack: at("cocks") - at("rises") - 0.1,
      length: 0.06,
      loud: 0.42,
    })
    // The last sign: its cheeks are full, and its finger is cocked.
    squeak(synth, {
      from: 620,
      to: 980,
      after: at("cocks"),
      length: 0.1,
      loud: 0.3,
    })
    tone(synth, { from: 1320, after: at("cocks"), length: 0.2, loud: 0.16 })
  },
  strike(synth) {
    shh(synth, 0.2, 0.3)
    // All of a finger, on all of a floor, and once more.
    const lands = FALLS_FOR / 60
    thump(synth, 62, 0.66, 0.3, lands)
    flap(synth, { pitch: 380, loud: 0.34, length: 0.16, after: lands })
    flap(synth, { pitch: 520, loud: 0.16, length: 0.08, after: lands + 0.17 })
  },
  // It is out of breath, and its finger is too heavy for it, twice.
  rest(synth) {
    for (const after of [0.35, 0.72, 1.1]) {
      breath(synth, { from: 900, to: 520, after, length: 0.14, loud: 0.16 })
    }
    for (const after of [0.73, 1.23]) {
      flap(synth, { pitch: 360, loud: 0.16, length: 0.08, after })
    }
  },
  hit: (synth) =>
    flap(synth, { pitch: vary(480, 0.08), loud: 0.42, length: 0.12 }),
  fell(synth) {
    shh(synth, 0.7, 0.2, 0.08)
    pop(synth, { pitch: 520, loud: 0.24, after: 0.2 })
  },
}
