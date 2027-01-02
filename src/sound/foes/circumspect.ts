import {
  COCKS,
  LIFTS,
  STARTS,
  SWING_STEPS,
  TAPS,
  TUGS,
} from "@/src/sim/foes/circumspectLegs"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  beats,
  boing,
  chime,
  click,
  creak,
  knock,
  squeak,
  thump,
} from "../materials"
import { later, noise, vary } from "../synth"
import type { FoeVoice } from "./voice"

const seconds = (steps: number) => steps / STEPS_PER_SECOND

/** Compasses: a screw that is turned, notch by notch, and a pencil that comes down. */
export const circumspect: Partial<FoeVoice> = {
  windup(synth) {
    // It snaps shut, and opens again as far as the hero is off. There it taps.
    knock(synth, { pitch: 470, loud: 0.22, after: 0.02 })
    for (const after of beats(5, seconds(TAPS - STARTS - 5))) {
      const pitch = 430 + after * 500
      click(synth, { pitch, loud: 0.13, after: after + seconds(STARTS + 3) })
    }
    knock(synth, { pitch: 620, loud: 0.34, after: seconds(TAPS) })
    // Up goes the leg, and the screw with it.
    const lifts = { after: seconds(LIFTS), attack: 0.4, length: 0.2 }
    creak(synth, { from: 150, to: 350, loud: 0.15, ...lifts })
    beats(9, seconds(COCKS - LIFTS) - 0.04, 1.4).forEach((after, i) => {
      const at = after + seconds(LIFTS)
      click(synth, { pitch: 560 + i * 60, loud: 0.12 + i * 0.012, after: at })
    })
    // The last sign: it is as far back as it goes, and its eyeglass rings.
    const last = seconds(COCKS)
    knock(synth, { pitch: 880, loud: 0.3, after: last })
    chime(later(synth, last), 1568, 0.24, 0.22)
  },
  strike(synth) {
    // All the way around, and into the floor.
    const swish = { attack: seconds(SWING_STEPS) * 0.8, length: 0.08 }
    noise(synth, { from: 500, to: 3000, loud: 0.42, q: 1.6, ...swish })
    const down = later(synth, seconds(SWING_STEPS))
    thump(down, 82, 0.5)
    knock(down, { pitch: 340, loud: 0.45 })
    boing(down, { from: 520, to: 300, loud: 0.13, after: 0.03, length: 0.4 })
  },
  rest(synth) {
    // It pulls, and the point doesn't come.
    TUGS.slice(0, 2).forEach((tug, i) => {
      const pulls = { after: seconds(tug), attack: 0.08, length: 0.08 }
      squeak(synth, {
        from: 300 + i * 50,
        to: 470 + i * 70,
        loud: 0.1,
        ...pulls,
      })
    })
  },
  hit(synth) {
    chime(synth, vary(880, 0.06), 0.3, 0.16)
    knock(synth, { pitch: vary(520, 0.06), loud: 0.3 })
  },
  fell(synth) {
    // The point breaks. Then a leg falls over, and after a while the other.
    click(synth, { pitch: 1500, loud: 0.4, after: 0.03 })
    boing(synth, { from: 620, to: 250, loud: 0.2, after: 0.08, length: 0.35 })
    for (const after of [0.28, 0.48]) {
      chime(later(synth, after), vary(700, 0.12), 0.16, 0.2)
      knock(synth, { pitch: vary(330, 0.1), loud: 0.2, after })
    }
  },
}
