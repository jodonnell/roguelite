import type { FoeName } from "@/src/sim/foes"
import { pitchOf } from "./scale"
import { bell, noise, type Synth, tone, vary } from "./synth"

type Feats = Readonly<Record<string, (synth: Synth) => void>>

/** What sounds the same with every champion. */
const COMMON: Feats = {
  braces(synth) {
    // A foot is put down.
    tone(synth, { from: vary(150, 0.05), to: 70, length: 0.14, loud: 0.42 })
    const crown = { pitch: pitchOf("A6"), after: 0.03 }
    bell(synth, { ...crown, length: 0.3, loud: 0.1, bent: 0.02 })
  },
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
  crumbailiff: {
    taken(synth) {
      // A till: somebody has just made some money.
      for (const [i, note] of (["A5", "E6"] as const).entries()) {
        const ring = { after: 0.1 + i * 0.09, length: 0.7, loud: 0.16 }
        bell(synth, { pitch: pitchOf(note), ...ring })
      }
      noise(synth, { from: 2400, to: 900, length: 0.12, loud: 0.2, q: 1 })
    },
    refused(synth) {
      tone(synth, { from: 420, to: 200, length: 0.16, loud: 0.26 })
      const lid = { pitch: pitchOf("D6"), after: 0.12 }
      bell(synth, { ...lid, length: 0.25, loud: 0.12, bent: 0.03 })
    },
    fumbles(synth) {
      tone(synth, { from: 300, to: 520, length: 0.09, loud: 0.26 })
      const more = { after: 0.11, length: 0.12, loud: 0.24 }
      tone(synth, { from: 360, to: 640, ...more })
    },
    flat(synth) {
      tone(synth, { from: 150, to: 44, length: 0.34, loud: 0.5 })
      noise(synth, { from: 900, to: 160, length: 0.4, loud: 0.32, q: 0.7 })
    },
  },
  dandelord: {
    sheds(synth) {
      noise(synth, { from: 3400, to: 1200, length: 0.22, loud: 0.2, q: 0.8 })
      tone(synth, { from: 520, to: 300, length: 0.14, loud: 0.2 })
    },
    bald(synth) {
      noise(synth, { from: 2600, to: 400, length: 0.6, loud: 0.17, q: 0.7 })
      // He whistles as he comes down.
      tone(synth, { from: 880, to: 180, length: 0.9, loud: 0.13 })
    },
  },
  slipsmith: {
    takes(synth) {
      // A cork, out and in again.
      tone(synth, { from: 320, to: 900, length: 0.07, loud: 0.34 })
      const back = { after: 0.16, length: 0.06, loud: 0.26 }
      tone(synth, { from: 800, to: 300, ...back })
      bell(synth, { pitch: pitchOf("A5"), after: 0.2, length: 0.5, loud: 0.1 })
    },
    drinks(synth) {
      for (const [i, from] of [260, 330, 420].entries()) {
        const gulp = { after: i * 0.12, length: 0.09, loud: 0.22 }
        tone(synth, { from, to: from * 0.6, ...gulp })
      }
      noise(synth, { from: 1400, to: 2600, length: 0.3, loud: 0.08, q: 2 })
    },
  },
  tapewyrm: {
    snaps(synth) {
      noise(synth, { from: 3000, to: 500, length: 0.16, loud: 0.26, q: 0.7 })
      tone(synth, { from: 880, to: 70, length: 0.3, loud: 0.4 })
    },
    cut(synth) {
      // Two blades that meet, and what was tight flies off.
      noise(synth, { from: 6400, to: 3000, length: 0.06, loud: 0.3, q: 2 })
      const off = { after: 0.05, length: 0.22, loud: 0.3 }
      tone(synth, { from: 240, to: 980, ...off })
    },
  },
}

/** Something that a champion does beside its moods, by its word for it. */
export const playFeat = (synth: Synth, kind: FoeName, what: string) =>
  (FEATS[kind]?.[what] ?? COMMON[what])?.(synth)
