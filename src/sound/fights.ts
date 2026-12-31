import type { FurnitureName } from "@/src/sim/furniture"
import { readsOut } from "./foes/stenotaph"
import { tinkle } from "./glass"
import { bell, later, noise, type Synth, tone, vary } from "./synth"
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
  toyRam(synth) {
    // Hooves of wood scrape the floor, and a spring is let go in its catch.
    for (const at of [0, 0.2, 0.38, 0.52]) {
      const from = vary(520, 0.1)
      noise(later(synth, at), { from, to: 1100, length: 0.11, loud: 0.26 })
      tone(later(synth, at), { from: 210, to: 160, length: 0.07, loud: 0.16 })
    }
  },
}

/** Plays its warning, if it has one. */
export const warnOf = (synth: Synth, piece: FurnitureName): boolean => {
  WARNINGS[piece]?.(synth)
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
    // Small and high, so that it is heard over a fight and warns of nothing.
    tone(synth, { from: pitchOf("A5"), length: 0.22, loud: 0.09 })
    tone(later(synth, 0.09), { from: pitchOf("D6"), length: 0.34, loud: 0.09 })
    tinkle(later(synth, 0.12), 2, 0.03)
  },
}
