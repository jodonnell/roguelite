import type { FurnitureName } from "@/src/sim/furniture"
import { readsOut } from "./foes/stenotaph"
import { evened } from "./levels"
import { tinkle } from "./glass"
import { beats, boing, click, creak, flick, knock } from "./materials"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"
import { pitchOf } from "./scale"

/*
 * What helps in a fight. Each warns in its own voice for as long as it takes, and is
 * lower and longer than a blow when it comes down.
 */

const WARNINGS: Partial<Record<FurnitureName, (synth: Synth) => void>> = {
  dinnerGong(synth) {
    // A hum that swells, as when a finger goes round and round on brass.
    const swell = { attack: 0.42, length: 0.14, loud: 0.26 }
    tone(synth, { from: pitchOf("D3"), to: pitchOf("F3"), ...swell })
    tone(synth, {
      from: pitchOf("A3"),
      to: pitchOf("C4"),
      ...swell,
      loud: 0.12,
    })
  },
  echoBell(synth) {
    // It draws breath: small strokes, faster and higher.
    ;[0, 0.13, 0.24, 0.33, 0.4, 0.46].forEach((after, i) => {
      const pitch = 700 + i * 90
      bell(synth, { pitch, after, length: 0.09, loud: 0.26, bent: 0.02 })
    })
  },
  flatIron(synth) {
    // A rope creaks, three times and higher each time.
    for (const [i, at] of [0, 0.21, 0.42].entries()) {
      const from = 190 + i * 55
      const creak = { from, to: from * 1.5, attack: 0.03, length: 0.15 }
      tone(later(synth, at), {
        type: "sawtooth",
        cutoff: 900,
        loud: 0.17,
        ...creak,
      })
      noise(later(synth, at), { from: 1500, q: 3, length: 0.1, loud: 0.07 })
    }
  },
  greatRecord: readsOut,
  littleHouse(synth) {
    // Four small lamps are lit, each a little further up.
    for (const [i, note] of ["D5", "F5", "A5", "D6"].entries()) {
      bar(synth, {
        pitch: pitchOf(note),
        after: i * 0.15,
        length: 0.2,
        loud: 0.3,
      })
    }
  },
  toyRam(synth) {
    // Hooves of wood scrape the floor, and a spring is let go in its catch.
    for (const at of [0, 0.2, 0.38, 0.52]) {
      const from = vary(520, 0.1)
      noise(later(synth, at), { from, to: 1100, length: 0.11, loud: 0.26 })
      tone(later(synth, at), { from: 210, to: 160, length: 0.07, loud: 0.16 })
    }
  },
}

/** What else is about to happen, if one does nothing about it. */
export const TELLS: Readonly<Record<string, (synth: Synth) => void>> = {
  "mouseTrap creaks"(synth) {
    // A great spring, and wood that has never liked it.
    for (const [i, after] of [0, 0.36, 0.68, 0.92].entries()) {
      const from = 175 + i * 40
      creak(synth, { from, to: from * 1.5, after, loud: 0.5, length: 0.09 })
    }
    boing(synth, { from: 98, to: 220, attack: 0.9, length: 0.14, loud: 0.3 })
  },
  "chandelier cut"(synth) {
    click(synth, { pitch: 740, loud: 0.42, length: 0.06 })
    // The chain runs, link by link, and its glass begins to shake.
    beats(9, 0.5, 1.5).forEach((after, i) => {
      const pitch = i % 2 ? 660 : 784
      bar(synth, { pitch, after: 0.04 + after, length: 0.05, loud: 0.26 })
    })
    tinkle(later(synth, 0.2), 6, 0.05)
  },
  "saw cracks"(synth) {
    for (const [i, after] of [0, 0.22, 0.4, 0.54, 0.64].entries()) {
      const pitch = 340 - i * 24
      knock(synth, { pitch, after, loud: 0.36, length: 0.05 })
      noise(synth, { from: 1200, after, length: 0.03, loud: 0.3 })
    }
  },
  "cannon burns"(synth) {
    // The fuse fizzes, and the higher the shorter.
    const fuse = { attack: 0.6, length: 0.14, loud: 0.42, q: 2 }
    noise(synth, { from: 700, to: 1200, ...fuse })
    // And all of its iron hums with it.
    tone(synth, { from: 98, to: 165, attack: 0.6, length: 0.14, loud: 0.3 })
    for (const after of beats(8, 0.7, 1.3)) {
      flick(synth, { pitch: 1000, after, loud: 0.2 })
    }
  },
}

/** Whether a piece warns of something by this. */
export const isTell = (piece: string, what: string): boolean =>
  (what === "warns" && piece in WARNINGS) || `${piece} ${what}` in TELLS

/** Plays its warning, if it has one. */
export const warnOf = (synth: Synth, piece: FurnitureName): boolean => {
  WARNINGS[piece]?.(evened(synth, piece))
  return piece in WARNINGS
}

export const FIGHTS = {
  bong(synth: Synth) {
    bell(synth, { pitch: pitchOf("D3"), length: 2.6, loud: 0.5, bent: 0.02 })
    tone(synth, { from: 73, to: 69, length: 1.4, loud: 0.42 })
    noise(synth, { from: 2600, to: 900, length: 0.5, loud: 0.14 })
  },
  slammed(synth: Synth) {
    tone(synth, { from: 130, to: 34, length: 0.42, loud: 0.75, attack: 0.002 })
    noise(synth, {
      filter: "lowpass",
      from: 900,
      to: 160,
      length: 0.3,
      loud: 0.5,
    })
    bell(synth, { pitch: 392, length: 0.7, loud: 0.13, bent: 0.05 })
  },
  butted(synth: Synth) {
    tone(synth, { from: 190, to: 60, length: 0.2, loud: 0.5, attack: 0.002 })
    noise(synth, { from: 1100, q: 0.7, length: 0.09, loud: 0.3 })
    // Its spring goes on for a while.
    tone(later(synth, 0.08), {
      from: 330,
      to: 290,
      length: 0.4,
      loud: 0.09,
      wobble: { rate: 17, depth: 40 },
    })
  },
  readied(synth: Synth) {
    // A catch falls shut. It has only one note, as two would be a knack.
    click(synth, { pitch: 420, loud: 0.24, length: 0.05 })
    bar(synth, { pitch: pitchOf("F5"), after: 0.06, length: 0.3, loud: 0.13 })
  },
}
