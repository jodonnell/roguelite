import { RIGHTING_STEPS, RIGHTS, WINDUP } from "@/src/sim/foes/pewter"
import { beats, breath, click, creak, knock, thump } from "../materials"
import { bar, noise, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** When each of these is heard, in seconds after its wind-up has begun. */
const at = (step: number) => step / 60
const { gathers, heaves, towers, leans } = WINDUP

/** A pew of pewter: it sits back, groans up onto its end, and holds its breath. */
export const pewter: Partial<FoeVoice> = {
  windup(synth) {
    // It starts, and sits back on its springs.
    bar(synth, { pitch: 392, after: 0.01, length: 0.1, loud: 0.22 })
    creak(synth, {
      from: 190,
      to: 105,
      after: at(gathers),
      attack: 0.16,
      length: 0.12,
      loud: 0.42,
    })
    // Its head hits the floor, and one long groan goes up with its tail end.
    knock(synth, { pitch: 150, after: at(heaves + 9), loud: 0.3 })
    creak(synth, {
      from: 92,
      to: 262,
      after: at(heaves),
      attack: at(towers - heaves),
      length: 0.07,
      loud: 0.72,
    })
    // Somebody lights its windows, one after the other, up to the top.
    for (let i = 0; i < 6; i += 1) {
      const after = at(gathers + ((towers + 4 - gathers) * i) / 6)
      click(synth, { pitch: 520 * 1.12 ** i, after, loud: 0.1 })
    }
    // The last sign: it breathes in, and a small bell is rung.
    breath(synth, {
      from: 420,
      to: 1100,
      after: at(leans),
      attack: 0.15,
      length: 0.05,
      loud: 0.34,
    })
    bar(synth, { pitch: 784, after: at(leans), length: 0.24, loud: 0.34 })
  },
  strike(synth) {
    // All of the air goes with it.
    noise(synth, { from: 260, to: 950, attack: 0.27, length: 0.06, loud: 0.42 })
    creak(synth, { from: 240, to: 90, attack: 0.1, length: 0.16, loud: 0.3 })
  },
  rest(synth) {
    // All of the pew is there, and then its ends once more.
    thump(synth, 52, 0.6, 0.26, 0.2)
    bar(synth, { pitch: 147, length: 0.6, loud: 0.46 })
    bar(synth, { pitch: 208, after: 0.02, length: 0.4, loud: 0.24 })
    bar(synth, { pitch: 165, after: 0.21, length: 0.2, loud: 0.2 })
    // Its paws can't reach the floor.
    for (const after of beats(7, 0.6)) {
      click(synth, { pitch: vary(640, 0.12), loud: 0.1, after: 0.36 + after })
    }
    // It rolls over its side, and is back on its feet.
    creak(synth, {
      from: 120,
      to: 190,
      after: at(RIGHTS),
      attack: 0.2,
      length: 0.1,
      loud: 0.3,
    })
    for (const late of [0, 0.05, 0.11]) {
      const after = at(RIGHTS + RIGHTING_STEPS) + late
      knock(synth, { pitch: vary(230, 0.08), after, loud: 0.2 })
    }
  },
  clang(synth) {
    bar(synth, { pitch: vary(262, 0.03), length: 0.34, loud: 0.42 })
    noise(synth, { from: 1300, q: 0.8, length: 0.03, loud: 0.24 })
  },
  hit(synth) {
    // The cushion, and then the rest of it.
    noise(synth, { filter: "lowpass", from: 700, length: 0.12, loud: 0.5 })
    bar(synth, { pitch: vary(330, 0.04), length: 0.14, loud: 0.26 })
  },
  fell(synth) {
    bar(synth, { pitch: 196, after: 0.05, length: 0.7, loud: 0.26 })
    for (const after of [0.2, 0.31, 0.38]) {
      knock(synth, { pitch: vary(260, 0.1), loud: 0.18, after })
    }
  },
}
