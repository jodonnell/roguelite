import { beats, knock } from "../materials"
import { noise, vary, type Synth } from "../synth"
import type { LordSound } from "./sound"

const scratches = (synth: Synth, count: number, loud: number) => {
  for (const after of beats(count, count * 0.16)) {
    const from = vary(1500, 0.18)
    const stroke = { after, attack: 0.03, length: vary(0.07, 0.3), loud, q: 3 }
    noise(synth, { from, to: from * 1.3, ...stroke })
  }
}

export const stenotaph: LordSound<"stenotaph"> = {
  piece: "stenotaph",
  warnings: {
    bellows: 1,
    clapper: 2,
    cross: 0.83,
    quilt: 1.86,
    rule: 0.63,
    stamp: 1.48,
    stays: 0.89,
    stop: 0.68,
  },
  door: {
    evened: 2,
    /** He writes, and stops, and crosses it out. */
    through(synth, beat) {
      scratches(synth, 7, 0.17)
      if (beat % 2 === 0) return
      const across = { after: 1.5, attack: 0.16, length: 0.12, loud: 0.2, q: 4 }
      noise(synth, { from: 900, to: 1700, ...across })
    },
    opens(synth) {
      scratches(synth, 4, 0.2)
      // Then he puts the pen down.
      knock(synth, { pitch: 210, after: 0.66, loud: 0.26 })
    },
  },
  shots: {},
}
