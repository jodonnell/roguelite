import { glow } from "../glass"
import { pitchOf } from "../scale"
import { noise } from "../synth"
import { bass, drum, fiddle, lute, reed, shaker, tap } from "./instruments"
import {
  BEATS,
  between,
  type Moment,
  noteAt,
  type Phrase,
  type Piece,
} from "./piece"

const rafters: Phrase = {
  tune: [
    "A4 - C5 E5 - D5 -",
    "B4 - G4 B4 - E5 -",
    "C5 - A4 F5 - E5 -",
    "D5 - - B4 - . .",
  ],
  chords: [
    ["A2", "E3", "A3", "C4"],
    ["E3", "G3", "B3", "E4"],
    ["F3", "A3", "C4", "F4"],
    ["G3", "B3", "D4", "G4"],
  ],
}
const swallows: Phrase = {
  tune: [
    "E5 - G5 A5 - G5 -",
    "F5 - D5 A4 - - -",
    "G5 - E5 C5 - D5 -",
    "E5 - - - - . .",
  ],
  chords: [
    ["C3", "G3", "C4", "E4"],
    ["D3", "A3", "D4", "F4"],
    ["E3", "G3", "C4", "E4"],
    ["A2", "E3", "A3", "C4"],
  ],
}
const skylight: Phrase = {
  tune: [
    "C6 - B5 G5 - E5 -",
    "A5 - F5 C5 - F5 -",
    "E5 - C5 A4 - C5 -",
    "B4 - D5 E5 - - -",
  ],
  chords: [
    ["C3", "G3", "C4", "E4"],
    ["F3", "A3", "C4", "F4"],
    ["A2", "E3", "A3", "C4"],
    ["E3", "B3", "E4", "G4"],
  ],
}

/** Where a bar leans: on three, two and two, and not on two, two and three. */
const LEANS = [0, 3, 5]
const chordOf = ({ phrase, bar }: Moment) => phrase.chords[bar].map(pitchOf)

/**
 * The castle on other days: quicker and lighter on its feet, with a fiddle. It is
 * made like the first piece, and goes by the color of the room as well.
 */
export const loft: Piece = {
  pace: 0.172,
  phrases: [rafters, swallows, skylight],
  parts: [
    {
      name: "draught",
      heard: (color) => 1 - 0.75 * color,
      play(synth, { bar, beat, pace }) {
        if (beat > 0 || bar % 2 > 0) return
        const seconds = BEATS * pace
        // It whistles through a crack, and dies down again.
        const breath = { attack: seconds * 0.8, length: seconds * 0.9 }
        noise(synth, { from: 520, to: 760, q: 9, loud: 0.05, ...breath })
        reed(synth, pitchOf("A2"), seconds * 1.7, 0.1)
        reed(synth, pitchOf("E2"), seconds * 1.7, 0.13)
      },
    },
    {
      name: "glass",
      heard: (color) => 1 - 0.5 * color,
      play(synth, moment) {
        if (moment.beat > 0 || moment.bar % 2 > 0) return
        const note = noteAt(moment.phrase.tune, moment)
        if (note) glow(synth, note.pitch, 0.15, 1.3)
      },
    },
    {
      name: "strings",
      heard: between(0.08, 0.4),
      play(synth, moment) {
        const { beat, pace } = moment
        const [, fifth, third, top] = chordOf(moment)
        if (!LEANS.includes(beat)) {
          lute(synth, top, pace * 1.3, 0.05)
          return
        }
        lute(synth, fifth, pace * 2.5, beat === 0 ? 0.13 : 0.1)
        lute(synth, third, pace * 2.5, 0.1)
      },
    },
    {
      name: "bass",
      heard: between(0.3, 0.55),
      play(synth, moment) {
        const { beat, pace } = moment
        if (!LEANS.includes(beat)) return
        const [root, fifth] = chordOf(moment)
        const pitch = beat === 3 ? fifth / 2 : root / 2
        bass(synth, pitch, pace * 2.2, beat === 0 ? 0.23 : 0.17)
      },
    },
    {
      name: "drum",
      heard: between(0.45, 0.75),
      play(synth, { bar, beat }) {
        if (beat === 0) drum(synth, 0.27, 80)
        if (beat === 3) drum(synth, 0.14, 100)
        if (beat === 5) tap(synth, 0.09)
        if (bar % 2 > 0 && beat === 6) tap(synth, 0.055)
        if (!LEANS.includes(beat)) shaker(synth, 0.03)
      },
    },
    {
      name: "bellows",
      heard: between(0.6, 0.95),
      play(synth, moment) {
        // Between the steps of the dance, and never on them.
        if (moment.beat !== 1 && moment.beat !== 4) return
        for (const pitch of chordOf(moment).slice(1)) {
          reed(synth, pitch, moment.pace * 1.6, 0.032)
        }
      },
    },
    {
      name: "fiddle",
      heard: between(0.7, 1),
      play(synth, moment) {
        const note = noteAt(moment.phrase.tune, moment)
        if (note) fiddle(synth, note.pitch, note.beats * moment.pace, 0.12)
      },
    },
  ],
}
