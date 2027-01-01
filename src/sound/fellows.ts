import type { FellowsEvent } from "@/src/sim/fellows/fellows"
import { boing, jingle, squeak, thump } from "./materials"
import type { Synth } from "./synth"

/** Plain sounds for what is only tried out. */
const SOUNDS: Readonly<Record<FellowsEvent["what"], (synth: Synth) => void>> = {
  calls: (synth) =>
    squeak(synth, { from: 420, to: 760, loud: 0.22, length: 0.24 }),
  climbs: (synth) => boing(synth, { from: 170, to: 330, loud: 0.26 }),
  strikes: (synth) =>
    squeak(synth, { from: 620, to: 880, loud: 0.14, length: 0.08 }),
  thrown: (synth) =>
    squeak(synth, { from: 900, to: 360, loud: 0.26, length: 0.32 }),
  left: (synth) =>
    squeak(synth, { from: 560, to: 820, loud: 0.16, length: 0.3 }),
  home: (synth) => jingle(synth, 10, 0.1),
  asks: (synth) => jingle(synth, 3, 0.12),
  pulls: (synth) => jingle(synth, 6, 0.16),
  lands(synth) {
    thump(synth, 62, 0.55, 0.4)
    jingle(synth, 5, 0.12)
  },
  waves: (synth) =>
    squeak(synth, { from: 520, to: 700, loud: 0.14, length: 0.2 }),
}

export const playFellows = (synth: Synth, what: FellowsEvent["what"]) =>
  SOUNDS[what](synth)
