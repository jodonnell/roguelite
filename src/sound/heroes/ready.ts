import type { HeroName } from "@/src/sim/heroes"
import { glow } from "../glass"
import { click, flap, jingle, knock } from "../materials"
import { pitchOf } from "../scale"
import { bar, noise, type Synth, tone } from "../synth"

/** What each of them has at hand again. It is heard first, and only just. */
const THINGS: Partial<Record<HeroName, (synth: Synth) => void>> = {
  angler: (synth) => knock(synth, { pitch: 220, loud: 0.26 }),
  beekeeper(synth) {
    const hum = { attack: 0.03, length: 0.1, loud: 0.13, cutoff: 900 }
    tone(synth, { type: "sawtooth", from: 220, to: 330, ...hum })
  },
  bellguard: (synth) => bar(synth, { pitch: 294, length: 0.12, loud: 0.17 }),
  doorward: (synth) => click(synth, { pitch: 520, loud: 0.24, length: 0.05 }),
  foxglove: (synth) => glow(synth, pitchOf("D5"), 0.12, 0.2),
  grandmother(synth) {
    for (const after of [0, 0.05])
      click(synth, { pitch: 980, loud: 0.12, after })
  },
  magpie: (synth) => jingle(synth, 2, 0.08, 0.03),
  miller: (synth) =>
    noise(synth, {
      from: 520,
      to: 340,
      attack: 0.02,
      length: 0.08,
      loud: 0.34,
    }),
  warhorse: (synth) => flap(synth, { pitch: 760, loud: 0.26, length: 0.06 }),
}

/**
 * The knack can be used again, or is as strong as it gets. For all heroes it is the
 * same two notes, a fifth apart, which nothing else in the game plays.
 */
export const playReady = (synth: Synth, hero: HeroName) => {
  THINGS[hero]?.(synth)
  for (const [after, note] of [
    [0.05, "D5"],
    [0.13, "A5"],
  ] as const) {
    const from = pitchOf(note)
    const shape = { after, attack: 0.003, loud: 0.2 }
    tone(synth, { type: "triangle", from, length: 0.26, ...shape })
    tone(synth, { from: from * 2, length: 0.09, ...shape, loud: 0.05 })
  }
}
