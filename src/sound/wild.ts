import type { WildWhat } from "@/src/sim/wild/wild"
import { chime, flap, thump } from "./materials"
import { rising } from "./scale"
import { later, type Synth } from "./synth"

/* What is heard of the ideas that are only tried out: see `src/sim/wild/`. */

const SOUNDS: Readonly<Record<WildWhat, (synth: Synth) => void>> = {
  begins: (synth) => chime(synth, rising(0), 0.16, 0.3),
  learned(synth) {
    for (const i of [0, 1, 2, 4])
      chime(later(synth, i * 0.08), rising(i), 0.14, 0.4)
  },
  round: (synth) => chime(synth, rising(0) / 2, 0.16, 0.35),
  strikes: (synth) => flap(synth, { pitch: 620, loud: 0.18 }),
  together(synth) {
    thump(synth, 70, 0.55, 0.22)
    chime(synth, rising(3), 0.2, 0.5)
    chime(later(synth, 0.05), rising(5), 0.16, 0.5)
  },
}

export const playWild = (synth: Synth, what: WildWhat) => SOUNDS[what](synth)
