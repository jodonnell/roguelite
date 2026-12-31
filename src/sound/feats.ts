import type { FoeName } from "@/src/sim/foes"
import { pitchOf } from "./scale"
import { bell, noise, type Synth, tone, vary } from "./synth"

type Feats = Readonly<Record<string, (synth: Synth) => void>>

/** What sounds the same with every champion. */
const COMMON: Feats = {
  dazed(synth) {
    // A knock on wood, and then the birds in its head.
    tone(synth, { from: vary(240, 0.05), to: 90, length: 0.16, loud: 0.42 })
    noise(synth, { from: 900, to: 300, length: 0.12, loud: 0.24 })
    ;["A5", "D6", "A5", "D6", "F6"].forEach((note, i) => {
      const pitch = pitchOf(note)
      const when = { after: 0.16 + i * 0.09, length: 0.24 }
      bell(synth, { pitch, ...when, loud: 0.09, bent: 0.02 })
    })
  },
}

/** What only one of them is heard to do. */
const FEATS: Partial<Record<FoeName, Feats>> = {
  lonesole: {
    trips(synth) {
      // A lace is pulled tight, and something large loses its footing.
      tone(synth, { from: 300, to: 980, length: 0.16, loud: 0.2 })
      const slide = { type: "triangle", after: 0.15, length: 0.42 } as const
      tone(synth, { ...slide, from: 760, to: 150, loud: 0.26 })
    },
  },
}

/** Something that a champion does beside its moods, by its word for it. */
export const playFeat = (synth: Synth, kind: FoeName, what: string) =>
  (FEATS[kind]?.[what] ?? COMMON[what])?.(synth)
