import {
  LAST_SIGN,
  LIES_FOR,
  TUG_STEPS,
  TUGS,
  WINDUP_STEPS,
} from "@/src/sim/foes/dingle"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { click, creak, flap, pop } from "../materials"
import { pitchOf } from "../scale"
import { bar, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/**
 * A trill of two notes in turn. No other bell in the game trills: it is the sound of
 * the ward, both when that is laid and when it breaks.
 */
export const trill = (
  synth: Synth,
  notes: readonly [string, string],
  { times, loud, after = 0 }: { times: number; loud: number; after?: number },
) => {
  for (let i = 0; i < times; i += 1) {
    const from = pitchOf(notes[i % 2])
    const strike = { after: after + i * 0.036, attack: 0.002 }
    const fade = loud * (1 - (i / times) * 0.6)
    tone(synth, { from, length: 0.13, loud: fade, ...strike })
    tone(synth, { from: from * 2, length: 0.03, loud: fade * 0.2, ...strike })
  }
}

const SNAPS_AT = (WINDUP_STEPS - LAST_SIGN) / STEPS_PER_SECOND
const BACK_AT = 0.15
const OVER_AT = 0.36
const FILLS_AT = 0.52
/** Two notes in turn, so many times, until it snaps. */
const HUMS = 9
const PULLS_AT = Array.from(
  { length: TUGS },
  (_, i) => (LIES_FOR - (TUGS - i) * TUG_STEPS) / STEPS_PER_SECOND,
)

/**
 * One little bell of many. It swings back, and over its own head, and hums to itself there,
 * louder and louder. The last of it is always the same: it snaps shut, and is silent.
 */
export const dingle: Partial<FoeVoice> = {
  windup(synth) {
    tone(synth, { from: 1319, to: 2093, length: 0.07, loud: 0.14 })
    bar(synth, { pitch: 784, length: 0.16, loud: 0.17, after: BACK_AT })
    flap(synth, { pitch: 900, loud: 0.2, after: BACK_AT })
    bar(synth, { pitch: 1175, length: 0.2, loud: 0.21, after: OVER_AT })
    flap(synth, { pitch: 1300, loud: 0.3, after: OVER_AT - 0.06 })
    const apart = (SNAPS_AT - FILLS_AT) / HUMS
    for (let i = 0; i < HUMS; i += 1) {
      const from = (i % 2 ? 1760 : 1568) * (1 + i * 0.012)
      const shape = { after: FILLS_AT + i * apart, attack: 0.008, length: 0.07 }
      tone(synth, { type: "triangle", from, loud: 0.07 + i * 0.016, ...shape })
      tone(synth, { from: from / 2, loud: 0.05 + i * 0.012, ...shape })
    }
    click(synth, { pitch: 1900, loud: 0.3, after: SNAPS_AT })
    bar(synth, { pitch: 2637, length: 0.05, loud: 0.26, after: SNAPS_AT })
  },
  strike(synth) {
    tone(synth, { from: 2093, to: 784, length: 0.24, loud: 0.18 })
  },
  rest(synth, { attack }) {
    // Its champion never gets stuck.
    if (attack) return
    for (const [i, after] of PULLS_AT.entries()) {
      const pull = { after, attack: 0.16, loud: 0.07 + i * 0.02 }
      creak(synth, { from: 300 + i * 50, to: 460 + i * 90, ...pull })
      for (const beat of [0, 0.07, 0.14, 0.21]) {
        flap(synth, { pitch: 1500, loud: 0.07, after: after + beat })
      }
    }
    const off = LIES_FOR / STEPS_PER_SECOND
    pop(synth, { pitch: 520, loud: 0.2, after: off })
    bar(synth, { pitch: 1568, length: 0.14, loud: 0.1, after: off + 0.05 })
  },
  hit(synth) {
    const from = vary(1175, 0.04)
    tone(synth, { type: "triangle", from, length: 0.09, loud: 0.18 })
  },
}
