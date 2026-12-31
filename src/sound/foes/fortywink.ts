import { beats, creak, pop } from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** An old potato: it snores, with a whistle in it. Awake, it is a rolling rock. */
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
    // It rocks, further each time, until it is over the edge.
    for (const [i, after] of [0, 0.24, 0.45, 0.61].entries()) {
      const from = 105 + i * 26
      const rock = { after, attack: 0.05, length: 0.11, loud: 0.42 }
      tone(synth, { type: "triangle", from, to: from * 1.7, ...rock })
      noise(synth, {
        filter: "lowpass",
        from: 420 + i * 130,
        ...rock,
        loud: 0.34,
      })
    }
    const growl = { attack: 0.55, length: 0.18, loud: 0.17, cutoff: 700 }
    const wobble = { rate: 21, depth: 13 }
    tone(synth, { type: "sawtooth", from: 88, to: 175, wobble, ...growl })
  },
  strike(synth) {
    for (const after of beats(9, 0.9, 1.3)) {
      const bump = { after, length: 0.09 }
      tone(synth, { from: vary(120, 0.1), to: 62, loud: 0.3, ...bump })
      noise(synth, {
        filter: "lowpass",
        from: vary(600, 0.2),
        loud: 0.22,
        ...bump,
      })
    }
  },
  rest: (synth) =>
    creak(synth, { from: 150, to: 105, attack: 0.2, length: 0.3, loud: 0.2 }),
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
