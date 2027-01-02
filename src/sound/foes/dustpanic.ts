import { DOWNED } from "@/src/sim/foes/swoop"
import { WINDUP } from "@/src/sim/foes/dustpanic"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, breath, flap, knock, pop, squeak } from "../materials"
import { bell, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const [REARS, HOLDS, TIPS] = [WINDUP.rears, WINDUP.holds, WINDUP.tips].map(
  (steps) => steps / STEPS_PER_SECOND,
)

/** Straw over a floor. */
const brush = (synth: Synth, after: number, loud: number, up = 1) =>
  noise(synth, {
    from: vary(2100, 0.08) * up,
    to: 3300 * up,
    after,
    attack: 0.04,
    length: 0.07,
    loud,
    q: 1.1,
  })

/** Dust in the throat of something that is all throat. */
const cough = (synth: Synth, after: number, loud: number) => {
  const shape = { after, attack: 0.008, length: 0.08 }
  noise(synth, { from: vary(620, 0.1), to: 300, q: 1.3, loud, ...shape })
  const voice = { type: "sawtooth", cutoff: 900 } as const
  tone(synth, {
    from: vary(240),
    to: 150,
    loud: loud * 0.5,
    ...voice,
    ...shape,
  })
}

/** Sheet metal with straw for wings: it sweeps, draws in air, and clanks. */
export const dustpanic: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 4 !== 1) return
    brush(synth, 0, 0.07)
    brush(synth, 0.17, 0.06, 1.15)
  },
  windup(synth) {
    // There is dirt!
    squeak(synth, { from: 620, to: 1040, loud: 0.3 })
    // Its brushes go up, and its mouth open: it draws in more and more air.
    flap(synth, { pitch: 1400, loud: 0.4, after: REARS, length: 0.14 })
    const lasts = TIPS - REARS
    const draws = { after: REARS, attack: lasts * 0.85, length: lasts * 0.15 }
    breath(synth, { from: 300, to: 1700, loud: 0.34, ...draws })
    tone(synth, { from: 165, to: 440, loud: 0.14, ...draws })
    for (const after of beats(4, TIPS - HOLDS, 1.4))
      brush(synth, HOLDS + after, 0.16, 1.2)
    // Over it goes: a clank of its jaw.
    knock(synth, { pitch: 540, loud: 0.45, after: TIPS })
    bell(synth, { pitch: 830, length: 0.14, loud: 0.12, after: TIPS })
  },
  strike(synth) {
    noise(synth, { from: 600, to: 2600, length: 0.36, loud: 0.36, q: 1.1 })
    for (const after of [0.04, 0.16, 0.28]) brush(synth, after, 0.2)
  },
  rest(synth, { attack }) {
    if (attack === DOWNED) return
    knock(synth, { pitch: 300, loud: 0.35 })
    for (const after of [0.42, 0.56, 0.95]) cough(synth, after, 0.22)
  },
  hit(synth) {
    bell(synth, { pitch: vary(620, 0.08), length: 0.12, loud: 0.16 })
    knock(synth, { pitch: 410, loud: 0.3 })
  },
  fell(synth) {
    // The fluff is out at last.
    pop(synth, { pitch: 520, loud: 0.3, after: 0.12 })
    squeak(synth, { from: 900, to: 1500, loud: 0.12, after: 0.26 })
  },
  antics: {
    // A pan that somebody has hit very well.
    downed(synth) {
      bell(synth, { pitch: 392, length: 0.7, loud: 0.42 })
      bell(synth, { pitch: 587, length: 0.5, loud: 0.24, after: 0.01 })
      for (const [i, after] of beats(4, 0.5, 1.5).entries())
        knock(synth, {
          pitch: 460 - i * 40,
          loud: 0.3 - i * 0.05,
          after: 0.3 + after,
        })
    },
  },
}
