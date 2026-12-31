import { breath } from "../materials"
import { glow } from "../glass"
import { pitchOf } from "../scale"
import { tone } from "../synth"
import type { FoeVoice } from "./voice"

/** What is left of a foe: a small light, that yawns and means to get up again. */
export const glimmer: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat === 1) glow(synth, pitchOf("A4"), 0.09, 0.5)
  },
  windup(synth) {
    // Two rims of glass that go up together, and beat against each other.
    const wobble = { rate: 9, depth: 11 }
    for (const [note, up] of [
      ["D4", "D5"],
      ["A4", "A5"],
    ] as const) {
      const swell = { attack: 1.05, length: 0.2, loud: 0.2, wobble }
      tone(synth, { from: pitchOf(note), to: pitchOf(up), ...swell })
    }
    breath(synth, {
      from: 420,
      to: 1300,
      attack: 0.95,
      length: 0.25,
      loud: 0.2,
    })
  },
  strike(synth) {
    // It is up. This is the fall of a foe, backwards.
    breath(synth, {
      from: 500,
      to: 2300,
      attack: 0.16,
      length: 0.06,
      loud: 0.34,
    })
    const up = { attack: 0.14, length: 0.12, loud: 0.3 }
    tone(synth, { type: "triangle", from: 196, to: 392, ...up })
  },
  hit: (synth) => glow(synth, pitchOf("E5"), 0.3, 0.12),
  fell(synth) {
    // Two wet fingers.
    breath(synth, {
      from: 2300,
      to: 900,
      attack: 0.01,
      length: 0.1,
      loud: 0.24,
    })
  },
}
