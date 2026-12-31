import { pitchOf } from "../scale"
import { noise } from "../synth"
import {
  bass,
  drum,
  flute,
  lute,
  musicBox,
  reed,
  shaker,
  tap,
} from "./instruments"
import {
  BEATS,
  between,
  type Moment,
  noteAt,
  type Phrase,
  type Piece,
} from "./piece"

const home: Phrase = {
  tune: [
    "D5 - A4 - E5 - F5",
    "D5 - B4 - G4 - -",
    "A4 - F5 - E5 D5 C5",
    "E5 - - - G4 - -",
  ],
  chords: [
    ["D3", "A3", "D4", "F4"],
    ["G3", "B3", "D4", "G4"],
    ["D3", "A3", "D4", "F4"],
    ["C3", "G3", "C4", "E4"],
  ],
}
const meadow: Phrase = {
  tune: [
    "C5 - F5 - A5 - G5",
    "B4 - D5 - G5 - -",
    "E5 - C5 - A4 B4 C5",
    "D5 - - - - . .",
  ],
  chords: [
    ["F3", "A3", "C4", "F4"],
    ["G3", "B3", "D4", "G4"],
    ["A3", "C4", "E4", "A4"],
    ["D3", "A3", "D4", "F4"],
  ],
}
const stairs: Phrase = {
  tune: [
    "D5 - F5 - Bb4 - C5",
    "E5 - G5 - C5 - D5",
    "F5 - A5 - D5 - E5",
    "C6 - A5 - F5 - -",
  ],
  chords: [
    ["Bb2", "F3", "Bb3", "D4"],
    ["C3", "G3", "C4", "E4"],
    ["D3", "A3", "D4", "F4"],
    ["F3", "A3", "C4", "F4"],
  ],
}
const lantern: Phrase = {
  tune: [
    "B4 - E5 - G5 - -",
    "F5 E5 D5 - B4 - -",
    "C#5 - E5 - A4 - B4",
    "C#5 - - - E5 - -",
  ],
  chords: [
    ["E3", "B3", "E4", "G4"],
    ["G3", "B3", "D4", "G4"],
    ["A3", "C#4", "E4", "A4"],
    ["A3", "C#4", "E4", "A4"],
  ],
}

/** Which note of the chord the lute plays at each beat. */
const PICKING = [0, 2, 3, 1, 2, 3, 2] as const
const chordOf = ({ phrase, bar }: Moment) => phrase.chords[bar].map(pitchOf)

/** Four phrases that fit in any order, as the castle's rooms do. */
export const PHRASES = [home, meadow, stairs, lantern] as const

/**
 * The castle. The feeling is the color of the room: while that is charcoal there is
 * wind and now and then a note of the tune, and each foe that falls brings back
 * some of those who play the rest.
 */
export const castle: Piece = {
  pace: 0.19,
  phrases: PHRASES,
  parts: [
    {
      name: "wind",
      heard: (color) => 1 - 0.75 * color,
      play(synth, { bar, beat, pace }) {
        if (beat > 0 || bar % 2 > 0) return
        const seconds = BEATS * pace
        const swell = { attack: seconds, hold: seconds * 0.4, length: seconds }
        noise(synth, { from: 320, to: 210, q: 3, loud: 0.035, ...swell })
        reed(synth, pitchOf("D2"), seconds * 1.7, 0.15)
        reed(synth, pitchOf("A2"), seconds * 1.7, 0.1)
      },
    },
    {
      name: "music box",
      heard: (color) => 1 - 0.45 * color,
      play(synth, moment) {
        // Only the first note of every other bar: a tune half forgotten.
        if (moment.beat > 0 || moment.bar % 2 > 0) return
        const note = noteAt(moment.phrase.tune, moment)
        if (note) musicBox(synth, note.pitch, 1.6, 0.2)
      },
    },
    {
      name: "lute",
      heard: between(0.08, 0.4),
      play(synth, moment) {
        const { beat, pace } = moment
        const loud = beat === 0 ? 0.13 : 0.085
        lute(synth, chordOf(moment)[PICKING[beat]], pace * 3.5, loud)
      },
    },
    {
      name: "bass",
      heard: between(0.3, 0.55),
      play(synth, moment) {
        const { beat, pace } = moment
        const [root, fifth] = chordOf(moment)
        if (beat === 0) bass(synth, root / 2, pace * 4, 0.24)
        if (beat === 4) bass(synth, fifth / 2, pace * 2.5, 0.18)
      },
    },
    {
      name: "drum",
      heard: between(0.45, 0.75),
      play(synth, { bar, beat }) {
        if (beat === 0) drum(synth, 0.3)
        if (beat === 4) drum(synth, 0.17, 88)
        if (beat === 2 || beat === 6) tap(synth, 0.075)
        if (bar === 3 && beat === 5) tap(synth, 0.06)
        shaker(synth, beat % 2 === 0 ? 0.035 : 0.018)
      },
    },
    {
      name: "reeds",
      heard: between(0.6, 0.95),
      play(synth, moment) {
        if (moment.beat > 0) return
        for (const pitch of chordOf(moment).slice(1)) {
          reed(synth, pitch, moment.pace * BEATS * 0.85, 0.036)
        }
      },
    },
    {
      name: "flute",
      heard: between(0.7, 1),
      play(synth, moment) {
        const note = noteAt(moment.phrase.tune, moment)
        if (note) flute(synth, note.pitch, note.beats * moment.pace, 0.13)
      },
    },
  ],
}
