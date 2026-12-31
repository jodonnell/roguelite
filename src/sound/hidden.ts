import type { FurnitureName } from "@/src/sim/furniture"
import { pitchOf } from "./scale"
import { bell, noise, type Synth, tone, vary } from "./synth"

/*
 * What is heard of hidden rooms. All of it is softer than any foe, so that nobody
 * takes it for a warning.
 */

type Sound = (synth: Synth, id: number) => void
type Sounds = Partial<Record<FurnitureName, Readonly<Record<string, Sound>>>>

const STARS = ["A4", "C5", "D5", "E5", "G5", "A5", "C6"] as const

/** The way in takes the hero: air is drawn in, and a chord opens behind it. */
const goesIn: Sound = (synth) => {
  noise(synth, {
    from: 300,
    to: 2400,
    q: 1.2,
    attack: 0.4,
    length: 0.62,
    loud: 0.2,
  })
  for (const [i, note] of (["D4", "A4", "E5", "C6"] as const).entries()) {
    tone(synth, {
      from: pitchOf(note),
      after: 0.3 + i * 0.09,
      length: 1.3,
      loud: 0.1,
    })
  }
}

const sounds: Sounds = {
  coldHearth: {
    takes: goesIn,
    draws(synth) {
      noise(synth, {
        from: 180,
        to: 620,
        q: 2.4,
        attack: 0.3,
        length: 0.8,
        loud: 0.2,
      })
      tone(synth, { from: 110, to: 165, attack: 0.3, length: 0.8, loud: 0.1 })
    },
  },
  deepBasin: {
    takes: goesIn,
    splashes(synth) {
      noise(synth, { from: 900, to: 260, q: 0.7, length: 0.3, loud: 0.2 })
      tone(synth, { from: 240, to: 520, after: 0.08, length: 0.16, loud: 0.12 })
    },
  },
  oldCarp: {
    // Each coin goes down with a bubble.
    keeps(synth) {
      tone(synth, { from: vary(330, 0.12), to: 700, length: 0.09, loud: 0.1 })
      bell(synth, { pitch: vary(1500, 0.03), length: 0.25, loud: 0.05 })
    },
    full(synth) {
      bell(synth, { pitch: pitchOf("D5"), length: 0.9, loud: 0.12 })
      tone(synth, { from: 160, to: 90, length: 0.25, loud: 0.2 })
    },
    counts(synth) {
      for (const i of [0, 1, 2, 3, 4]) {
        const after = i * 0.13
        noise(synth, { from: 2400, q: 2, after, length: 0.03, loud: 0.12 })
      }
    },
    pays(synth) {
      for (const [i, note] of (["D5", "A5", "D6"] as const).entries()) {
        bell(synth, {
          pitch: pitchOf(note),
          after: i * 0.07,
          length: 1,
          loud: 0.13,
        })
      }
    },
  },
  sleepingStar: {
    wakes(synth, id) {
      const from = pitchOf(STARS[id % STARS.length])
      bell(synth, { pitch: from, length: 1.1, loud: 0.14 })
      tone(synth, { from: from * 2, after: 0.05, length: 0.3, loud: 0.05 })
    },
    dozes(synth) {
      tone(synth, { from: 520, to: 300, attack: 0.05, length: 0.5, loud: 0.07 })
    },
    all(synth) {
      for (const [i, note] of STARS.entries()) {
        bell(synth, {
          pitch: pitchOf(note),
          after: i * 0.08,
          length: 1.6,
          loud: 0.12,
        })
      }
      noise(synth, {
        from: 5200,
        q: 0.5,
        after: 0.5,
        length: vary(0.9, 0.1),
        loud: 0.05,
      })
    },
  },
}

/** Plays what a piece of a hidden room does, or tells that it has no voice for it. */
export const playHidden = (
  synth: Synth,
  piece: FurnitureName,
  what: string,
  id: number,
): boolean => {
  const sound = sounds[piece]?.[what]
  sound?.(synth, id)
  return sound !== undefined
}
