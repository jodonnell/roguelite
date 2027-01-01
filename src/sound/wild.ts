import type { WildWhat } from "@/src/sim/wild/wild"
import { boing, breath, chime, flap, mumble, squeak, thump } from "./materials"
import { rising } from "./scale"
import { later, type Synth } from "./synth"

/* What is heard of the ideas that are only tried out: see `src/sim/wild/`. */

const SOUNDS: Readonly<Record<WildWhat, (synth: Synth) => void>> = {
  kneels(synth) {
    thump(synth, 90, 0.4)
    mumble(synth, { pitch: 300, syllables: 3, loud: 0.14, after: 0.2 })
  },
  ties(synth) {
    flap(synth, { pitch: 1300, loud: 0.3 })
    squeak(synth, { from: 500, to: 900, after: 0.08, loud: 0.14 })
    chime(later(synth, 0.16), rising(2), 0.14)
  },
  flings(synth) {
    breath(synth, { from: 500, to: 2400, attack: 0.05, loud: 0.4 })
    squeak(synth, { from: 480, to: 1000, length: 0.2, loud: 0.12 })
  },
  bats(synth) {
    thump(synth, 130, 0.4)
    boing(synth, { from: 300, to: 620, loud: 0.16 })
  },
  bowls: (synth) => thump(synth, 75, 0.6, 0.2),
  hitsOthers: (synth) => thump(synth, 62, 0.6, 0.22),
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
