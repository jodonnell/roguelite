import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  BACK_BY,
  DOWN_STEPS,
  LAST_SIGN,
  UP_BY,
  WINDUP_STEPS,
} from "@/src/sim/foes/hatboaSpine"
import {
  beats,
  boing,
  breath,
  creak,
  flap,
  knock,
  pop,
  squeak,
  thump,
} from "../materials"
import { later, noise, tone } from "../synth"
import type { FoeVoice } from "./voice"

const secondsOf = (steps: number) => steps / STEPS_PER_SECOND
/** When it draws back, when its mouth opens, and when its chin hits the floor. */
const DRAWS_BACK = secondsOf((UP_BY + BACK_BY) / 2)
const GAPES = secondsOf(WINDUP_STEPS - LAST_SIGN)
const LANDS = secondsOf(DOWN_STEPS)

/** A boa in a hatbox: cardboard, a hiss, and more of a spring than one would think. */
export const hatboa: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 5 !== 1) return
    knock(synth, { pitch: 180, loud: 0.09 })
    knock(synth, { pitch: 210, loud: 0.07, after: 0.12 })
  },
  windup(synth) {
    // The lid pops up: somebody has noticed something.
    pop(synth, { pitch: 300, loud: 0.3 })
    // Up it comes, rustling along the cardboard, and higher all the way.
    for (const [i, after] of beats(4, 0.24, 1.3).entries()) {
      const at = 0.15 + after
      flap(synth, { pitch: 700 + i * 180, loud: 0.2, after: at, length: 0.07 })
    }
    squeak(synth, {
      from: 330,
      to: 620,
      loud: 0.3,
      after: 0.16,
      attack: 0.08,
      length: 0.16,
    })
    // It draws itself back like a spring, and a hiss swells in its throat.
    creak(synth, {
      from: 210,
      to: 120,
      loud: 0.2,
      after: DRAWS_BACK,
      attack: 0.16,
      length: 0.14,
    })
    breath(synth, {
      from: 900,
      to: 2600,
      after: DRAWS_BACK,
      attack: GAPES - DRAWS_BACK,
      length: 0.05,
      loud: 0.2,
    })
    // Its mouth opens: always just so long before it lets go.
    knock(synth, { pitch: 320, loud: 0.34, after: GAPES, length: 0.05 })
    squeak(synth, {
      from: 740,
      to: 1040,
      loud: 0.34,
      after: GAPES,
      attack: 0.012,
      length: 0.1,
    })
  },
  strike(synth) {
    boing(synth, { from: 160, to: 540, loud: 0.46, length: 0.36 })
    noise(synth, {
      from: 700,
      to: 2600,
      attack: 0.02,
      length: 0.16,
      loud: 0.34,
    })
    // Its jaws meet, and there was nobody.
    knock(synth, { pitch: 260, loud: 0.3, after: 0.17, length: 0.05 })
  },
  rest(synth) {
    // All of it comes down on the floor: its chin, its neck, and its lid again.
    flap(synth, { pitch: 420, loud: 0.34, after: LANDS, length: 0.16 })
    thump(later(synth, LANDS), 78, 0.3, 0.12, 0.15)
    knock(synth, { pitch: 230, loud: 0.16, after: LANDS + 0.13 })
    for (const after of [0.42, 0.86]) {
      breath(synth, {
        from: 1500,
        to: 500,
        after,
        attack: 0.09,
        length: 0.28,
        loud: 0.13,
      })
    }
  },
  hit(synth) {
    flap(synth, { pitch: 900, loud: 0.42 })
    squeak(synth, { from: 620, to: 430, loud: 0.12 })
  },
  clang(synth) {
    // An empty box, one would say.
    knock(synth, { pitch: 165, loud: 0.55, length: 0.14 })
    knock(synth, { pitch: 240, loud: 0.2, after: 0.06 })
  },
  fell(synth) {
    const hiss = { after: 0.05, attack: 0.03, length: 0.42, loud: 0.22 }
    breath(synth, { from: 3000, to: 420, ...hiss })
    tone(synth, {
      from: 520,
      to: 150,
      after: 0.1,
      attack: 0.03,
      length: 0.38,
      loud: 0.12,
      wobble: { rate: 17, depth: 40 },
    })
    // The lid comes down last.
    knock(synth, { pitch: 230, loud: 0.3, after: 0.5 })
  },
}
