import { beats, click, creak, thump } from "../materials"
import { bar, bell, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const WINDUP = 116 / 60

/** An old lamp that straightens up: one bone after the other, and a bulb that sings. */
export const lumbago: Partial<FoeVoice> = {
  windup(synth) {
    beats(7, WINDUP * 0.88, 1.5).forEach((after, i) => {
      const from = 190 + i * 26
      creak(synth, { from, to: from * 1.3, after, length: 0.1, loud: 0.17 })
      click(synth, { pitch: 900 + i * 80, loud: 0.13, after: after + 0.08 })
    })
    tone(synth, {
      from: 220,
      to: 494,
      attack: WINDUP * 0.8,
      length: WINDUP * 0.16,
      loud: 0.12,
      wobble: { rate: 9, depth: 8 },
    })
  },
  strike(synth) {
    // Its back, the switch, and all toes at once.
    click(synth, { pitch: 1300, loud: 0.5 })
    bar(synth, { pitch: 196, length: 0.2, loud: 0.4 })
    tone(synth, { from: 494, to: 70, length: 0.4, loud: 0.3 })
    thump(synth, 66, 0.45, 0.2, 0.2)
  },
  rest(synth) {
    for (const after of [0.4, 0.95, 1.5]) {
      creak(synth, { from: 250, to: 200, after, length: 0.12, loud: 0.13 })
    }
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
