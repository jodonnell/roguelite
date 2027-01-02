import { BOUNCE, SQUASHED, WINDUP } from "@/src/sim/foes/fortywink"
import { FOE_GRAVITY } from "@/src/sim/foes/foe"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, breath, creak, flap, gulp, pop, squeak } from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** When it does what in its wind-up, in seconds. */
const AT = {
  yawns: WINDUP.yawns / STEPS_PER_SECOND,
  holds: WINDUP.holds / STEPS_PER_SECOND,
  nods: WINDUP.nods / STEPS_PER_SECOND,
} as const
/** From one landing to the next. */
const HOP = ((2 * BOUNCE) / FOE_GRAVITY + SQUASHED) / STEPS_PER_SECOND

/** A pillow: it snores, with a whistle in it. Awake, it yawns, and goes head over heels. */
export const fortywink: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 4 !== 1) return
    const wobble = { rate: 24, depth: 10 }
    const inward = { attack: 0.35, length: 0.25, loud: 0.07 }
    tone(synth, {
      type: "sawtooth",
      from: 92,
      to: 120,
      cutoff: 420,
      wobble,
      ...inward,
    })
    const whistle = { after: 0.9, attack: 0.12, length: 0.35, loud: 0.022 }
    tone(synth, { from: 990, to: 740, ...whistle })
  },
  windup(synth) {
    // It starts, and its cap goes up.
    squeak(synth, { from: 420, to: 880, loud: 0.16, length: 0.1 })
    // It yawns, all the way up and a little down again.
    const yawn = { after: AT.yawns, attack: 0.3, length: 0.22 }
    const voice = { wobble: { rate: 7, depth: 14 }, cutoff: 1100 }
    tone(synth, {
      type: "sawtooth",
      from: 150,
      to: 330,
      loud: 0.2,
      ...voice,
      ...yawn,
    })
    tone(synth, { type: "triangle", from: 300, to: 620, loud: 0.13, ...yawn })
    breath(synth, { from: 380, to: 1500, loud: 0.3, ...yawn })
    // Its mouth is shut on it, and its case strains.
    pop(synth, { pitch: 190, loud: 0.34, after: AT.holds })
    const strain = { after: AT.holds + 0.05, attack: 0.28, length: 0.1 }
    creak(synth, { from: 130, to: 250, loud: 0.3, ...strain })
    // The cap whips forward: always the same, and always as long before it comes.
    flap(synth, { pitch: 1500, loud: 0.42, after: AT.nods, length: 0.07 })
    gulp(synth, { from: 620, to: 1240, loud: 0.3, after: AT.nods })
  },
  strike(synth) {
    const whoosh = { from: 300, to: 1100, loud: 0.3, attack: 0.05 }
    breath(synth, { ...whoosh, length: 0.16 })
    // It lands on its head, on its feet, on its head, and on its feet.
    for (const after of [1, 2, 3].map((hop) => hop * HOP)) {
      const bump = { after, length: 0.13 }
      tone(synth, { from: vary(128, 0.08), to: 52, loud: 0.42, ...bump })
      noise(synth, {
        filter: "lowpass",
        from: vary(620, 0.2),
        loud: 0.32,
        ...bump,
      })
      flap(synth, { pitch: 700, loud: 0.2, after: after + 0.08 })
    }
  },
  rest(synth) {
    // All its air goes out of it, and then it wheezes.
    tone(synth, { from: 105, to: 42, length: 0.2, loud: 0.5 })
    noise(synth, { filter: "lowpass", from: 700, length: 0.16, loud: 0.42 })
    const out = { after: 0.06, attack: 0.04, length: 0.42 }
    breath(synth, { from: 1500, to: 320, loud: 0.34, ...out })
    squeak(synth, { from: 520, to: 210, loud: 0.1, ...out })
    for (const after of [0.72, 1.13]) {
      const wheeze = { after, attack: 0.12, length: 0.12, loud: 0.09 }
      breath(synth, { from: 620, to: 900, ...wheeze })
    }
  },
  hit(synth) {
    noise(synth, {
      filter: "lowpass",
      from: vary(900, 0.1),
      length: 0.09,
      loud: 0.5,
    })
    tone(synth, { from: 170, to: 110, length: 0.1, loud: 0.34 })
  },
  fell(synth) {
    for (const [i, after] of beats(4, 0.36).entries()) {
      pop(synth, { pitch: 300 - i * 40, loud: 0.14, after: 0.08 + after })
    }
  },
}
