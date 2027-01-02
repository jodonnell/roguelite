import { FREES, WINDUP } from "@/src/sim/foes/gavelkind"
import { beats, boing, breath, creak, flap, knock, thump } from "../materials"
import { later, noise, type Synth, vary } from "../synth"
import type { FoeVoice } from "./voice"

const secondsOf = (steps: number) => steps / 60

/**
 * A hammer that hangs in the air: it starts, hauls up its own head, knocks faster and
 * faster, draws in its breath, and whistles as it whirls over.
 */
export const gavelkind: Partial<FoeVoice> = {
  windup(synth) {
    const { dips, heaves, aimed, cocks, goes, ends } = WINDUP
    const at = secondsOf
    knock(synth, { pitch: 430, loud: 0.26, length: 0.05 })
    // It hauls.
    creak(synth, {
      from: 120,
      to: 230,
      after: at(dips),
      length: at(heaves - dips),
      loud: 0.2,
    })
    flap(synth, { pitch: 520, after: at(heaves + 4), length: 0.2, loud: 0.3 })
    // It calls for silence.
    beats(5, at(cocks - aimed - 2), 1.5).forEach((after, i) => {
      knock(synth, {
        pitch: 250 + i * 22,
        loud: 0.2 + i * 0.02,
        after: at(aimed) + after,
        length: 0.06,
      })
    })
    // The last sign: its caps come out, and it gasps.
    knock(synth, { pitch: 520, loud: 0.34, after: at(cocks + 2), length: 0.05 })
    breath(synth, {
      from: 500,
      to: 1500,
      after: at(cocks + 2),
      attack: 0.06,
      length: at(goes - cocks - 4),
      loud: 0.26,
    })
    noise(later(synth, at(goes)), {
      from: 500,
      to: 1500,
      length: at(ends - goes),
      loud: 0.3,
      q: 2,
    })
  },
  strike(synth) {
    noise(synth, { from: 1500, to: 420, length: 0.22, loud: 0.3, q: 2 })
  },
  rest(synth) {
    // Its handle hums, and then it pulls at its head, three times.
    boing(synth, { from: 150, to: 128, after: 0.06, length: 0.4, loud: 0.2 })
    ;[28, 48, 68].forEach((step, i) => {
      const loud = 0.11 + i * 0.03
      const [from, to] = [190 + i * 20, 270 + i * 40]
      creak(synth, { from, to, after: secondsOf(step), length: 0.16, loud })
    })
    knock(synth, { pitch: 360, loud: 0.22, after: secondsOf(FREES) })
  },
  hit: (synth) => knock(synth, { pitch: vary(430, 0.06), loud: 0.5 }),
  fell(synth) {
    creak(synth, { from: 260, to: 480, after: 0.05, length: 0.12, loud: 0.26 })
    for (const after of [0.25, 0.36, 0.42]) {
      knock(synth, { pitch: vary(300, 0.15), loud: 0.18, after })
    }
  },
}

/** It hits the floor, and the boards fly up. */
export const verdictFalls = (synth: Synth) => {
  knock(synth, { pitch: 190, loud: 0.5, length: 0.16 })
  thump(synth, 92, 0.5, 0.18, 0.3)
  for (const after of [0.02, 0.05, 0.1]) {
    const crack = { q: 0.7, length: 0.06, loud: 0.3 }
    noise(later(synth, after), { from: vary(1200, 0.25), to: 500, ...crack })
  }
  creak(synth, { from: 330, to: 200, after: 0.14, length: 0.16, loud: 0.2 })
}
