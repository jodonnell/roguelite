import { boing, click, gulp, thump } from "../materials"
import { bar, later, noise, slower, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** The bottom of an oilcan, pressed in and let go. */
const pump = (synth: Synth, pitch: number, after: number) => {
  boing(synth, {
    from: pitch,
    to: pitch * 0.8,
    after,
    length: 0.1,
    loud: 0.3,
    rate: 31,
  })
  click(synth, { pitch: pitch * 3, loud: 0.14, after })
}

/** An oilcan with a long nose: it is pumped up, higher and higher, and then it spits. */
export const slipsmith: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.45)
    for (const [i, after] of [0, 0.13, 0.24, 0.33, 0.41].entries()) {
      pump(synth, 330 + i * 60, after)
    }
    const last = { after: 0.42, attack: 0.08, length: 0.06, loud: 0.24 }
    gulp(synth, { from: 400, to: 1150, ...last })
  },
  strike(synth) {
    const jet = { attack: 0.02, length: 0.16 }
    noise(synth, { from: 900, to: 1500, q: 2.4, loud: 0.34, ...jet })
    gulp(synth, { from: 300, to: 760, loud: 0.3, length: 0.1 })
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

/** Somebody goes twice as fast now, and shines. */
export const oiled = (synth: Synth) => {
  const up = { attack: 0.02, length: 0.24, loud: 0.26 }
  tone(synth, { from: 294, to: 988, wobble: { rate: 14, depth: 22 }, ...up })
  noise(synth, { from: 700, to: 2000, q: 3, ...up, loud: 0.2 })
}

export const slips = (synth: Synth) => {
  const down = { attack: 0.01, length: 0.28, loud: 0.22 }
  tone(synth, { type: "triangle", from: 1250, to: 250, cutoff: 2200, ...down })
  thump(later(synth, 0.3), 78, 0.46, 0.16, 0.3)
  bar(synth, { pitch: 330, after: 0.31, length: 0.2, loud: 0.12 })
}
