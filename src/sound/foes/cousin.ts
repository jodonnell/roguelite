import { breath, creak, flap, jingle, squeak } from "../materials"
import { noise, slower, tone } from "../synth"
import type { FoeVoice } from "./voice"

/** The rival heir in a nightshirt of hot air: he leaks, and he counts. */
export const cousin: Partial<FoeVoice> = {
  idle(synth, { beat, isLaden }) {
    if (beat % 2 !== 1) return
    squeak(synth, { from: 520, to: 430, attack: 0.1, length: 0.2, loud: 0.05 })
    if (isLaden) jingle(synth, 3, 0.05)
  },
  windup(quick) {
    const synth = slower(quick, 1.15)
    // A net goes round over his head, and round again.
    for (const [i, after] of [0, 0.21, 0.38].entries()) {
      const round = { after, attack: 0.09, length: 0.08 }
      breath(synth, {
        from: 500 + i * 190,
        to: 950 + i * 260,
        loud: 0.42,
        ...round,
      })
    }
    const eager = { attack: 0.4, length: 0.15, loud: 0.2 }
    squeak(synth, { from: 330, to: 740, ...eager })
  },
  strike(synth) {
    noise(synth, {
      from: 1500,
      to: 480,
      attack: 0.05,
      length: 0.26,
      loud: 0.34,
    })
    squeak(synth, { from: 780, to: 420, length: 0.22, loud: 0.13 })
  },
  rest: (synth) =>
    creak(synth, { from: 240, to: 170, length: 0.16, loud: 0.2 }),
  hit(synth) {
    flap(synth, { pitch: 760, loud: 0.42 })
    squeak(synth, { from: 640, to: 800, length: 0.06, loud: 0.2 })
  },
  fell(synth) {
    // All of his air, and it takes its time.
    const out = { after: 0.06, attack: 0.03, length: 0.75, loud: 0.17 }
    const wobble = { rate: 23, depth: 38 }
    tone(synth, {
      type: "sawtooth",
      from: 230,
      to: 84,
      cutoff: 900,
      wobble,
      ...out,
    })
    noise(synth, { from: 1100, to: 420, q: 0.9, ...out, loud: 0.1 })
  },
}
