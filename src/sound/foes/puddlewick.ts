import {
  LAST_SIGN,
  POURS_AT,
  STUCK_STEPS,
  WINDUP_STEPS,
} from "@/src/sim/foes/puddlewick"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, breath, creak } from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const LAST_AT = (WINDUP_STEPS - LAST_SIGN) / STEPS_PER_SECOND
const LANDS_AT = POURS_AT / STEPS_PER_SECOND
const FREE_AT = STUCK_STEPS / STEPS_PER_SECOND

/**
 * A candle that melts, and heaves all that up: its warning sinks first, and then groans
 * its way up under the load, which drips faster and faster. The last of it is always the
 * same: its flame is drawn in, with a breath.
 */
export const puddlewick: Partial<FoeVoice> = {
  windup(synth) {
    const wobble = { rate: 5.5, depth: 11 }
    const sag = { after: 0.08, attack: 0.05, hold: 0.1, length: 0.3, loud: 0.2 }
    tone(synth, { type: "triangle", from: 340, to: 120, wobble, ...sag })
    breath(synth, { from: 300, to: 900, after: 0.1, attack: 0.3, loud: 0.16 })
    const heave = { after: 0.44, attack: 0.2, hold: 0.22, length: 0.16 }
    const strain = { rate: 9, depth: 16 }
    tone(synth, {
      type: "triangle",
      from: 125,
      to: 400,
      wobble: strain,
      loud: 0.24,
      ...heave,
    })
    for (const [i, after] of beats(6, 0.5, 1.5).entries()) {
      const from = vary(620, 0.06)
      const drop = { after: 0.52 + after, length: 0.04 }
      tone(synth, { from, to: from * 1.7, loud: 0.1 + i * 0.014, ...drop })
    }
    const last = { after: LAST_AT, attack: 0.1, length: 0.05, loud: 0.34 }
    noise(synth, { from: 700, to: 3400, q: 1.6, ...last })
  },
  strike(synth) {
    // Over it goes, and there it lies.
    noise(synth, { from: 1500, to: 400, attack: 0.03, length: 0.1, loud: 0.2 })
    const lands = { after: LANDS_AT }
    tone(synth, { from: 170, to: 52, length: 0.26, loud: 0.38, ...lands })
    noise(synth, {
      filter: "lowpass",
      from: 900,
      length: 0.24,
      loud: 0.3,
      ...lands,
    })
  },
  hit(synth) {
    // Soft and dull.
    const wax = { length: 0.1, loud: 0.24 }
    tone(synth, { from: vary(195), to: 105, ...wax })
    noise(synth, { from: 620, ...wax })
  },
  rest(synth) {
    // It pulls, and pulls again, and its head comes off the floor.
    creak(synth, { from: 120, to: 190, after: FREE_AT - 0.5, loud: 0.1 })
    creak(synth, { from: 130, to: 260, after: FREE_AT - 0.22, loud: 0.13 })
    tone(synth, {
      from: 180,
      to: 560,
      after: FREE_AT,
      length: 0.07,
      loud: 0.2,
    })
  },
}
