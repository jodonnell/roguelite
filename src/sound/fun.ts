import type { FunWhat } from "@/src/sim/fun/fun"
import { thump } from "./materials"
import { rising } from "./scale"
import { noise, type Synth, tone } from "./synth"
import { chime } from "./materials"

/** Plain sounds for ideas that are only tried out. */
const SOUNDS: Readonly<Record<FunWhat, (synth: Synth, force: number) => void>> =
  {
    cracks(synth, force) {
      // Higher, the more hang together: one hears what there is to break.
      const from = 2400 + force * 1600
      noise(synth, { from, q: 3, attack: 0.001, length: 0.05, loud: 0.16 })
      chime(synth, rising(Math.round(force * 12)), 0.05, 0.16)
    },
    lit: (synth) => thump(synth, 120, 0.3, 0.1),
    breaks(synth, force) {
      const loud = 0.16 + force * 0.16
      noise(synth, { filter: "highpass", from: 2600, length: 0.22, loud })
      for (let i = 0; i < 3; i += 1)
        tone(synth, {
          from: rising(5 + i * 2 + Math.round(force * 4)) * 1.01,
          after: i * 0.03,
          length: 0.26,
          loud: 0.05,
        })
      thump(synth, 70, force * 0.5, 0.25)
    },
  }

export const playFun = (synth: Synth, what: FunWhat, force: number) =>
  SOUNDS[what](synth, force)
