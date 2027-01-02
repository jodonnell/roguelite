import {
  ACROSS_STEPS,
  HOLD_STEPS,
  LAST_SIGN,
  STARTS,
  WINDUP_STEPS,
} from "@/src/sim/foes/moonbob"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { bar, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const seconds = (steps: number) => steps / STEPS_PER_SECOND
const CLICKS = 7
/** The notes that wind down while it is dizzy. */
const DIZZY = [784, 698, 587, 523, 440]

/** The bob of a great clock: it snores, yawns as it is wound up, and swings there and back. */
export const moonbob: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // In, and then out. A room is long, so this has to stay in the background.
    if (beat % 4 !== 1) return
    const snore = { type: "sawtooth", cutoff: 380 } as const
    const wobble = { rate: 21, depth: 9 }
    const breath = { attack: 0.3, length: 0.3, loud: 0.07, wobble }
    tone(synth, { ...snore, from: 78, to: 104, ...breath })
    const sigh = { after: 0.95, attack: 0.15, length: 0.5, loud: 0.035 }
    noise(synth, { from: 900, to: 420, ...sigh })
  },
  windup(synth) {
    // It starts up with a snort, and its bobble rings.
    noise(synth, { from: 700, to: 1500, attack: 0.02, length: 0.1, loud: 0.1 })
    bar(synth, { pitch: 1047, length: 0.16, loud: 0.1 })
    // A yawn, as wide as a barn door, while its rod is drawn back click by click.
    const gapes = { after: seconds(STARTS), attack: 0.38, hold: 0.06 }
    const voice = { type: "sawtooth", cutoff: 620 } as const
    const wobble = { rate: 5, depth: 7 }
    tone(synth, {
      ...voice,
      from: 110,
      to: 233,
      wobble,
      ...gapes,
      length: 0.16,
      loud: 0.13,
    })
    noise(synth, { from: 320, to: 1300, ...gapes, length: 0.14, loud: 0.09 })
    for (let i = 0; i < CLICKS; i += 1) {
      const after = seconds(STARTS) + 0.06 + 0.56 * (i / CLICKS) ** 0.8
      const from = i % 2 ? 620 : 500
      const click = { after, length: 0.03, loud: 0.1 + i * 0.01 }
      tone(synth, { type: "square", from, to: from * 0.7, ...click })
    }
    // It shuts its mouth on that, and hums with all the light in it, ever higher.
    const shuts = seconds(WINDUP_STEPS - HOLD_STEPS - 6)
    tone(synth, { from: 190, to: 90, after: shuts, length: 0.1, loud: 0.26 })
    const hums = { after: shuts + 0.03, attack: 0.3, length: 0.14, loud: 0.16 }
    tone(synth, { type: "triangle", from: 220, to: 330, ...hums })
    // The last sign: it rears, and its bobble rings twice.
    const signs = seconds(WINDUP_STEPS - LAST_SIGN)
    bar(synth, { pitch: 1047, after: signs, length: 0.1, loud: 0.2 })
    bar(synth, { pitch: 1568, after: signs + 0.07, length: 0.2, loud: 0.24 })
  },
  strike(synth) {
    // It is fastest in the middle of each way, and that is where it is loudest.
    const across = { attack: 0.7, length: 0.44, loud: 0.42, q: 1.1 }
    noise(synth, { from: 240, to: 640, ...across })
    tone(synth, { from: 52, to: 92, attack: 0.7, length: 0.44, loud: 0.34 })
    const turns = seconds(ACROSS_STEPS)
    bar(synth, { pitch: 392, after: turns, length: 0.09, loud: 0.17 })
    const back = { after: turns + 0.05, attack: 0.6, length: 0.4, q: 1.1 }
    noise(synth, { from: 560, to: 250, ...back, loud: 0.34 })
  },
  rest(synth) {
    // A music box that runs down: now is the time to hit it.
    let after = 0.05
    DIZZY.forEach((from, i) => {
      const wobble = { rate: 6, depth: from * 0.022 }
      const note = { after, length: 0.34, loud: 0.15 - i * 0.014 }
      tone(synth, { from, wobble, ...note })
      after += 0.25 + i * 0.09
    })
  },
  hit(synth) {
    bar(synth, { pitch: vary(523, 0.04), length: 0.32, loud: 0.2 })
  },
  fell(synth) {
    // Its spring flies off.
    const wobble = { rate: 31, depth: 60 }
    const spring = { after: 0.05, length: 0.5, loud: 0.17, wobble }
    tone(synth, { type: "triangle", from: 330, to: 880, ...spring })
  },
}
