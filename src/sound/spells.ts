import type { SpellName } from "@/src/sim/spells"
import type { Deed } from "@/src/sim/spells/spell"
import { tinkle } from "./glass"
import { pitchOf } from "./scale"
import { later, noise, type Synth, tone } from "./synth"

/*
 * Found spells sound plain for now: each has a note of its own, and whatever they
 * do is told apart by its shape. `docs/reports/spells.md` says what they want.
 */
const NOTES: Readonly<Record<SpellName, string>> = {
  downToTheWick: "A3",
  encore: "A4",
  longCarpet: "G3",
  paperDart: "D5",
  sameDoorTwice: "E3",
  somebodyElsesHat: "A4",
  somebodysBathtub: "D3",
  springCabbage: "G4",
  stillLife: "C4",
  stitchInTime: "E5",
  suddenTree: "C3",
  takeItBack: "F4",
  theOtherOne: "G5",
  wrongWayUp: "F3",
}

const ping = (synth: Synth, pitch: number, loud: number, length = 0.4) => {
  tone(synth, { from: pitch, length, loud })
  tone(synth, { from: pitch * 2, length: length * 0.5, loud: loud * 0.4 })
}

const DEEDS: Readonly<Record<Deed, (synth: Synth, pitch: number) => void>> = {
  found(synth, pitch) {
    ping(synth, pitch, 0.16, 0.7)
    ping(later(synth, 0.14), pitch * 1.5, 0.16, 0.9)
  },
  taken(synth, pitch) {
    ping(synth, pitch, 0.2)
    ping(later(synth, 0.09), pitch * 1.5, 0.2)
    ping(later(synth, 0.18), pitch * 2, 0.2, 0.7)
  },
  ready(synth, pitch) {
    ping(synth, pitch * 2, 0.12, 0.5)
    tinkle(synth, 2, 0.05)
  },
  cast(synth, pitch) {
    const rush = { attack: 0.03, length: 0.24, loud: 0.2, q: 1.2 }
    noise(synth, { from: 600, to: 2400, ...rush })
    tone(synth, { from: pitch, to: pitch * 1.5, length: 0.24, loud: 0.24 })
  },
  failed(synth) {
    noise(synth, { from: 900, to: 300, length: 0.14, loud: 0.12 })
  },
  came(synth, pitch) {
    tone(synth, { from: pitch * 0.75, to: pitch, length: 0.16, loud: 0.24 })
  },
  worked(synth, pitch) {
    tone(synth, { from: pitch, to: pitch * 2, length: 0.18, loud: 0.26 })
  },
  struck(synth, pitch) {
    ping(synth, pitch, 0.3, 0.5)
    noise(synth, { from: 1800, to: 500, length: 0.16, loud: 0.26 })
    tinkle(synth, 3, 0.07)
  },
  ended(synth, pitch) {
    tone(synth, { from: pitch, to: pitch * 0.6, length: 0.2, loud: 0.12 })
    tinkle(synth, 2, 0.05)
  },
}

export const soundOfSpell = (synth: Synth, spell: SpellName, deed: Deed) =>
  DEEDS[deed](synth, pitchOf(NOTES[spell]))
