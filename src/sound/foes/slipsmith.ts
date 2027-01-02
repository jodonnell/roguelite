import { boing, breath, click, creak, gulp, squeak } from "../materials"
import { bar, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** Its lever goes down, and a mouthful of ink goes up its spout. */
const pump = (synth: Synth, pitch: number, after: number) => {
  creak(synth, { from: pitch * 0.5, to: pitch * 0.72, after, loud: 0.13 })
  const bottom = { from: pitch, to: pitch * 0.8, length: 0.12, rate: 31 }
  boing(synth, { ...bottom, after: after + 0.1, loud: 0.3 })
  click(synth, { pitch: pitch * 3, loud: 0.14, after: after + 0.1 })
  gulp(synth, {
    from: pitch * 0.8,
    to: pitch * 1.9,
    after: after + 0.17,
    attack: 0.04,
    length: 0.08,
    loud: 0.22,
  })
}

/**
 * An oilcan with a long nose: it starts, is pumped up three times, each time higher, and
 * holds its breath. A squeak is always the last that one hears before it flings.
 */
export const slipsmith: Partial<FoeVoice> = {
  windup(synth) {
    gulp(synth, { from: 520, to: 1180, loud: 0.2, length: 0.07 })
    for (const [i, after] of [0.2, 0.43, 0.65].entries()) {
      pump(synth, 300 + i * 80, after)
    }
    // All of it is in the ball now, and hardly holds.
    breath(synth, { from: 700, to: 1500, after: 0.86, length: 0.1, loud: 0.1 })
    const last = { after: 1.05, attack: 0.05, length: 0.12 }
    squeak(synth, { from: 620, to: 1240, loud: 0.26, ...last })
  },
  strike(synth) {
    // The spout whips over, and the ball comes off it with a smack.
    const whip = { attack: 0.03, length: 0.14 }
    noise(synth, { from: 600, to: 2100, q: 1.8, loud: 0.34, ...whip })
    const off = { after: 0.06, length: 0.12 }
    gulp(synth, { from: 260, to: 820, loud: 0.34, ...off })
    bar(synth, { pitch: 330, length: 0.16, loud: 0.2, after: 0.13 })
  },
  // It sits down hard, and its bottom pops out again.
  rest(synth, { attack }) {
    if (attack) return
    boing(synth, { from: 210, to: 130, length: 0.2, loud: 0.26, rate: 24 })
    const sigh = { after: 0.24, attack: 0.1, length: 0.24 }
    breath(synth, { from: 900, to: 420, loud: 0.1, ...sigh })
  },
  hit(synth) {
    bar(synth, { pitch: vary(494, 0.04), length: 0.13, loud: 0.34 })
    boing(synth, { from: 260, to: 200, length: 0.1, loud: 0.24, rate: 33 })
  },
  fell(synth) {
    for (const [i, after] of [0.12, 0.24, 0.35, 0.44].entries()) {
      gulp(synth, { from: 260 + i * 50, to: 560 + i * 80, after, loud: 0.15 })
    }
  },
  antics: {
    // Tin on oil: a squeal that slides down.
    skids(synth) {
      const wobble = { rate: 27, depth: 60 }
      const squeal = { length: 0.36, loud: 0.13, cutoff: 2600, wobble }
      tone(synth, { type: "sawtooth", from: vary(980), to: 330, ...squeal })
      noise(synth, { from: 2400, to: 700, length: 0.4, loud: 0.16, q: 2 })
    },
  },
}
