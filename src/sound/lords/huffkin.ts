import { pop } from "../materials"
import { pitchOf } from "../scale"
import { tone, vary, type Synth } from "../synth"
import type { LordSound } from "./sound"

/** An organ pipe, some rooms away. */
const pipe = (synth: Synth, note: string, after: number, hold: number) => {
  const shape = { after, attack: 0.12, hold, length: 0.3, cutoff: 620 }
  const from = pitchOf(note)
  tone(synth, { type: "sawtooth", from, loud: 0.2, ...shape })
  tone(synth, { from: from * 2, loud: 0.09, ...shape })
}

export const huffkin: LordSound<"huffkin"> = {
  piece: "huffkin",
  warnings: {
    barge: 1.34,
    chord: 3.26,
    flop: 1.33,
    pogo: 0.89,
    puffs: 0.79,
    rope: 1.12,
    skylark: 0.58,
    umbrella: 0.72,
  },
  door: {
    evened: 0.7,
    /** He holds a low note, and she is of another opinion. */
    through(synth, beat) {
      pipe(synth, "D3", 0, 0.7)
      if (beat % 2 === 0) pipe(synth, "A3", 0.35, 0.4)
      else for (const after of [0.8, 1]) pipe(synth, "Bb4", after, 0.05)
    },
    opens(synth) {
      for (const note of ["D3", "A3", "D4", "F4"]) pipe(synth, note, 0, 0.6)
    },
  },
  shots: {
    puff: (synth) => pop(synth, { pitch: vary(196, 0.05), loud: 0.3 }),
  },
}
