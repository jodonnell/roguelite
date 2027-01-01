import type { FunWhat } from "@/src/sim/fun/fun"
import { boing, jingle, squeak, thump } from "./materials"
import type { Synth } from "./synth"

/** Plain sounds for ideas that are only tried out. */
const SOUNDS: Readonly<Record<FunWhat, (synth: Synth) => void>> = {
  drops: (synth) => jingle(synth, 6, 0.1),
  counts: (synth) => jingle(synth, 1, 0.07),
  "loses count": (synth) =>
    squeak(synth, { from: 620, to: 420, loud: 0.2, length: 0.2 }),
  furious(synth) {
    thump(synth, 60, 0.5, 0.4)
    boing(synth, { from: 90, to: 190, loud: 0.3 })
  },
  gasps: (synth) =>
    squeak(synth, { from: 500, to: 1100, loud: 0.3, length: 0.3 }),
  slams: (synth) => thump(synth, 90, 0.4, 0.2),
  avenged: (synth) => jingle(synth, 16, 0.1, 0.05),
  whistles(synth) {
    squeak(synth, { from: 1500, to: 1900, loud: 0.16, length: 0.9 })
    squeak(synth, { from: 1890, to: 2390, loud: 0.08, length: 0.9 })
  },
  answers: (synth) => boing(synth, { from: 140, to: 260, loud: 0.3 }),
  clonks: (synth) => thump(synth, 320, 0.4, 0.15),
  fed: (synth) => jingle(synth, 12, 0.08, 0.03),
}

export const playFun = (synth: Synth, what: FunWhat) => SOUNDS[what](synth)
