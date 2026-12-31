import type { GameEvent } from "@/src/sim/events"
import { pitchOf, rising } from "./scale"
import { bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * Plain sounds for gear, until it gets voices of its own. The better a piece is,
 * the more notes it has and the longer they last.
 */

type Of<Type extends GameEvent["type"]> = Extract<GameEvent, { type: Type }>

const TIER_NOTES = [
  ["D4", "A4"],
  ["D4", "A4", "D5"],
  ["D4", "A4", "D5", "F5"],
  ["D4", "A4", "D5", "F5", "A5"],
  ["D4", "A4", "D5", "F5", "A5", "D6"],
]

export const letterLands = (synth: Synth) =>
  noise(synth, { from: 2600, to: 1100, length: 0.09, loud: 0.12 })

export const pennyLands = (synth: Synth) =>
  bell(synth, {
    pitch: vary(1568, 0.05),
    length: 0.2,
    loud: 0.12,
    bent: 0.02,
  })

export const gearSounds = {
  pieceLeft(synth: Synth, { tier }: Of<"pieceLeft">) {
    TIER_NOTES[tier].forEach((note, i) => {
      const pitch = pitchOf(note)
      const length = 0.7 + tier * 0.25
      bell(later(synth, i * 0.07), { pitch, length, loud: 0.14, bent: 0.01 })
    })
  },
  pieceWorn(synth: Synth, { tier }: Of<"pieceWorn">) {
    // A buckle, and then the light goes on in it.
    noise(synth, { from: 1800, length: 0.04, loud: 0.2 })
    tone(synth, { from: 180, to: 110, length: 0.08, loud: 0.3 })
    const pitch = rising(tier + 1)
    bell(later(synth, 0.08), { pitch, length: 0.6, loud: 0.16, bent: 0.01 })
  },
  setWoke(synth: Synth, { count }: Of<"setWoke">) {
    const notes = ["D4", "F4", "A4", "D5", "A5"].slice(0, count + 1)
    notes.forEach((note, i) => {
      const from = pitchOf(note)
      const swell = { attack: 0.05, hold: 0.2, length: 1, loud: 0.1 }
      tone(later(synth, i * 0.09), { type: "triangle", from, ...swell })
      bell(later(synth, i * 0.09), { pitch: from * 2, length: 1, loud: 0.1 })
    })
  },
  power(synth: Synth, { what }: Of<"power">) {
    switch (what) {
      case "flung":
      case "struck":
        tone(synth, { from: 190, to: 60, length: 0.22, loud: 0.5 })
        noise(synth, { from: 900, to: 300, length: 0.14, loud: 0.34 })
        break
      case "rings":
        bell(synth, { pitch: pitchOf("D3"), length: 2, loud: 0.42 })
        break
      case "breath":
        tone(synth, { from: 300, to: 620, attack: 0.1, length: 0.6, loud: 0.2 })
        noise(synth, { from: 700, to: 2400, length: 0.5, loud: 0.16 })
        break
      case "lost":
        noise(synth, { from: 3000, to: 700, length: 0.3, loud: 0.2 })
        break
      case "warm":
        tone(synth, { from: 520, to: 660, length: 0.12, loud: 0.07 })
        break
      case "throw":
      case "spark":
        break
      default:
        // It is ready, or there is one more of something.
        for (const [i, note] of ["A4", "E5"].entries()) {
          const from = pitchOf(note)
          tone(later(synth, i * 0.05), { from, length: 0.25, loud: 0.13 })
        }
    }
  },
  scrap(synth: Synth, { material }: Of<"scrap">) {
    const pitch = {
      glass: 1760,
      lead: 660,
      wax: 880,
      brass: 1320,
      thread: 1100,
    }
    bell(synth, { pitch: pitch[material], length: 0.18, loud: 0.14 })
  },
}
