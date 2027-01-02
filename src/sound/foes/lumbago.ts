import { WINDUP } from "@/src/sim/foes/lumbago"
import { beats, breath, click, creak, knock, squeak, thump } from "../materials"
import { bar, bell, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** When each of these is heard, in seconds after its wind-up has begun. */
const at = (step: number) => step / 60
const { gathers, bones, stretches, slips } = WINDUP

/** An old lamp that straightens up, bone by bone, yawns with joy, and then it says "krk". */
export const lumbago: Partial<FoeVoice> = {
  windup(synth) {
    // It starts, and bends down with a groan.
    bell(synth, { pitch: 1320, length: 0.14, loud: 0.12, bent: 0.02 })
    creak(synth, {
      from: 210,
      to: 120,
      after: at(gathers),
      attack: 0.14,
      length: 0.1,
      loud: 0.3,
    })
    // One bone after the other falls into place, each higher than the last.
    bones.forEach((step, i) => {
      const after = at(step)
      const pitch = 300 * 1.19 ** i
      knock(synth, { pitch, after, loud: 0.3 })
      click(synth, { pitch: pitch * 2.6, after: after + 0.03, loud: 0.15 })
      creak(synth, {
        from: 150 + i * 30,
        to: 200 + i * 40,
        after: after + 0.03,
        attack: 0.05,
        length: 0.07,
        loud: 0.15,
      })
    })
    // All of its light is on, and it stretches.
    tone(synth, {
      from: 330,
      to: 494,
      after: at(bones[2]),
      attack: at(slips - bones[2]),
      length: 0.05,
      loud: 0.12,
      wobble: { rate: 9, depth: 6 },
    })
    breath(synth, {
      from: 420,
      to: 1000,
      after: at(stretches),
      attack: at(slips - stretches) * 0.8,
      length: 0.06,
      loud: 0.3,
    })
    // The last sign: krk. And nothing more is heard.
    click(synth, { pitch: 1500, after: at(slips), loud: 0.5 })
    bar(synth, { pitch: 740, after: at(slips), length: 0.09, loud: 0.36 })
    squeak(synth, {
      from: 700,
      to: 1150,
      after: at(slips + 4),
      length: 0.05,
      loud: 0.16,
    })
  },
  strike(synth) {
    // All of its bones go at once, its shade claps over it, and the light is out.
    for (const after of beats(5, 0.09)) {
      click(synth, { pitch: vary(1200, 0.2), after, loud: 0.32 })
    }
    tone(synth, { from: 494, to: 70, length: 0.34, loud: 0.3 })
    thump(synth, 62, 0.55, 0.24, 0.3)
    bar(synth, { pitch: 196, after: 0.07, length: 0.3, loud: 0.4 })
  },
  rest(synth) {
    // It is out of breath, and its light tries to come back on.
    for (const after of [0.15, 0.68, 1.2]) {
      breath(synth, { from: 620, to: 340, after, loud: 0.16 })
    }
    for (const step of [76, 95]) {
      click(synth, { pitch: 2100, after: at(step), loud: 0.1 })
    }
    creak(synth, {
      from: 130,
      to: 220,
      after: at(86),
      attack: 0.24,
      length: 0.1,
      loud: 0.22,
    })
  },
  hit(synth) {
    bar(synth, { pitch: vary(370, 0.05), length: 0.14, loud: 0.34 })
    noise(synth, { from: 900, length: 0.05, loud: 0.2 })
  },
  fell(synth) {
    beats(5, 0.35).forEach((after, i) =>
      click(synth, { pitch: 1100 - i * 120, loud: 0.26, after }),
    )
    bell(synth, {
      pitch: 1175,
      after: 0.45,
      length: 0.35,
      loud: 0.14,
      bent: 0.03,
    })
  },
}
