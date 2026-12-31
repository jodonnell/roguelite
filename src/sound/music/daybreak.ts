import { glow } from "../glass"
import { pitchOf } from "../scale"
import { bass, horn, lute, musicBox, reed } from "./instruments"
import { BEATS, between, noteAt, type Piece } from "./piece"

/**
 * The title. It is still night in the window: a low hum, and one music box. As the
 * sun rises in there the others wake up, one with almost every bar.
 */
export const daybreak: Piece = {
  pace: 0.31,
  dawns: 4,
  phrases: [
    {
      tune: [
        "D4 - A4 - D5 - -",
        "C5 - G4 - E5 - -",
        "F5 - E5 - C5 - A4",
        "B4 - - - D5 - -",
      ],
      chords: [
        ["D3", "A3", "D4", "F4"],
        ["C3", "G3", "C4", "E4"],
        ["F3", "A3", "C4", "F4"],
        ["G3", "B3", "D4", "G4"],
      ],
    },
    {
      tune: [
        "A4 - D5 - F5 - -",
        "G5 - E5 - C5 - -",
        "D5 - F5 - A5 - -",
        "G5 - - - - . .",
      ],
      chords: [
        ["D3", "A3", "D4", "F4"],
        ["C3", "G3", "C4", "E4"],
        ["Bb2", "F3", "Bb3", "D4"],
        ["C3", "G3", "C4", "E4"],
      ],
    },
  ],
  parts: [
    {
      name: "night",
      heard: (sun) => 1 - 0.6 * sun,
      play(synth, { bar, beat, pace }) {
        if (beat > 0 || bar % 2 > 0) return
        const seconds = BEATS * pace
        reed(synth, pitchOf("D2"), seconds * 1.6, 0.14)
        reed(synth, pitchOf("A2"), seconds * 1.6, 0.08)
      },
    },
    {
      name: "music box",
      heard: () => 1,
      play(synth, moment) {
        const note = noteAt(moment.phrase.tune, moment)
        if (note) musicBox(synth, note.pitch, 1.5, 0.15)
        if (note || moment.beat % 2 > 0) return
        // Under a long note its drum goes on turning, and plucks a soft one.
        const { chords } = moment.phrase
        musicBox(synth, pitchOf(chords[moment.bar][3]), 1, 0.05)
      },
    },
    {
      name: "glass",
      heard: between(0.1, 0.5),
      play(synth, { phrase, bar, beat, pace }) {
        if (beat > 0) return
        for (const note of phrase.chords[bar].slice(2)) {
          glow(synth, pitchOf(note) * 2, 0.05, BEATS * pace * 0.7)
        }
      },
    },
    {
      name: "lute",
      heard: between(0.3, 0.75),
      play(synth, { phrase, bar, beat, pace }) {
        const pitch = pitchOf(phrase.chords[bar][[0, 1, 2, 3, 2, 3, 1][beat]])
        lute(synth, pitch, pace * 3, beat === 0 ? 0.1 : 0.06)
      },
    },
    {
      name: "bass",
      heard: between(0.5, 0.75),
      play(synth, { phrase, bar, beat, pace }) {
        const [root, fifth] = phrase.chords[bar]
        if (beat === 0) bass(synth, pitchOf(root) / 2, pace * 4, 0.2)
        if (beat === 4) bass(synth, pitchOf(fifth) / 2, pace * 2.5, 0.14)
      },
    },
    {
      name: "horn",
      heard: between(0.75, 1),
      play(synth, moment) {
        const note = noteAt(moment.phrase.tune, moment)
        if (!note) return
        horn(synth, note.pitch / 2, note.beats * moment.pace, 0.09)
      },
    },
  ],
}
