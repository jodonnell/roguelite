import { beats, boing, breath, flap, knock, pop, squeak } from "../materials"
import { noise, slower, tone } from "../synth"
import type { FoeVoice } from "./voice"

/** A boa in a hatbox: cardboard, a hiss, and more of a spring than one would think. */
export const hatboa: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 5 !== 1) return
    knock(synth, { pitch: 180, loud: 0.09 })
    knock(synth, { pitch: 210, loud: 0.07, after: 0.12 })
  },
  windup(quick) {
    const synth = slower(quick, 1.57)
    pop(synth, { pitch: 300, loud: 0.3 })
    // It draws itself together, and a hiss comes out under the lid.
    breath(synth, {
      from: 1100,
      to: 2400,
      attack: 0.36,
      length: 0.1,
      loud: 0.14,
    })
    for (const [i, after] of beats(5, 0.4, 1.4).entries()) {
      const from = 330 + i * 90
      const turn = { after, attack: 0.02, length: 0.05 }
      squeak(synth, { from, to: from * 1.3, loud: 0.5, ...turn })
    }
  },
  strike(synth) {
    boing(synth, { from: 180, to: 520, loud: 0.42, length: 0.34 })
    noise(synth, {
      from: 700,
      to: 2600,
      attack: 0.02,
      length: 0.16,
      loud: 0.3,
    })
  },
  rest(synth) {
    // All of it comes down on the floor, softly, and lets out its breath.
    flap(synth, { pitch: 420, loud: 0.3, after: 0.1, length: 0.14 })
    breath(synth, {
      from: 1500,
      to: 500,
      after: 0.25,
      attack: 0.08,
      length: 0.4,
      loud: 0.16,
    })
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
