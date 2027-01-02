import { squeak } from "../materials"
import { pitchOf } from "../scale"
import { tone, vary } from "../synth"
import type { LordSound } from "./sound"

export const treble: LordSound<"treble"> = {
  piece: "huffkin",
  warnings: {
    chord: 1.23,
    dive: 0.81,
    rope: 1.45,
    timber: 0.54,
    umbrella: 0.56,
    yodel: 0.87,
  },
  shots: {
    quaver(synth) {
      const from = pitchOf("D5") * vary(1, 0.01)
      tone(synth, {
        type: "triangle",
        from,
        to: from * 0.94,
        length: 0.16,
        loud: 0.17,
      })
    },
    squeal: (synth) =>
      squeak(synth, { from: 660, to: 494, length: 0.13, loud: 0.2 }),
    groan(synth) {
      const throat = { attack: 0.02, length: 0.16, loud: 0.2, cutoff: 700 }
      tone(synth, { type: "sawtooth", from: 131, to: 98, ...throat })
    },
  },
}
