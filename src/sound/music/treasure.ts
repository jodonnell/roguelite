import { glow } from "../glass"
import { pitchOf } from "../scale"
import { bass, flute, lute, musicBox } from "./instruments"
import { BEATS, between, noteAt, type Piece } from "./piece"

/**
 * Where there is treasure, nothing hurries. No drum, and long notes: glass that
 * sings, and a music box that goes down like coins into a chest. Those who play the
 * low notes and the second tune are there once the room has its color.
 */
export const treasure: Piece = {
  pace: 0.27,
  phrases: [
    {
      tune: [
        "A5 - E5 - C5 - -",
        "G5 - D5 - B4 - -",
        "F5 - C5 - A4 - B4",
        "C5 - - - . . .",
      ],
      over: [
        "C5 - - - - - -",
        "B4 - - - D5 - -",
        "A4 - - - - - -",
        "G4 - - - E4 - -",
      ],
      chords: [
        ["F3", "C4", "E4", "A4"],
        ["G3", "B3", "D4", "G4"],
        ["D3", "A3", "C4", "F4"],
        ["C3", "G3", "C4", "E4"],
      ],
    },
    {
      tune: [
        "E5 - G5 - B5 - -",
        "A5 - - - E5 - -",
        "F5 - A5 - C6 - -",
        "B5 - G5 - D5 - -",
      ],
      over: [
        "B4 - - - G4 - -",
        "C5 - - - - - -",
        "A4 - C5 - F5 - -",
        "D5 - - - B4 - -",
      ],
      chords: [
        ["E3", "B3", "E4", "G4"],
        ["A2", "E3", "A3", "C4"],
        ["F3", "A3", "C4", "F4"],
        ["G3", "B3", "D4", "G4"],
      ],
    },
  ],
  parts: [
    {
      name: "glass",
      heard: () => 1,
      play(synth, { phrase, bar, beat, pace }) {
        if (beat > 0) return
        const seconds = BEATS * pace
        for (const note of phrase.chords[bar].slice(1, 3)) {
          glow(synth, pitchOf(note) * 2, 0.045, seconds * 0.75)
        }
      },
    },
    {
      name: "music box",
      heard: (color) => 0.7 + 0.3 * color,
      play(synth, moment) {
        const note = noteAt(moment.phrase.tune, moment)
        if (note) musicBox(synth, note.pitch, 1.3, 0.11)
      },
    },
    {
      name: "lute",
      heard: between(0.2, 0.5),
      play(synth, { phrase, bar, beat, pace }) {
        if (beat % 2 > 0) return
        const pitch = pitchOf(phrase.chords[bar][beat / 2])
        lute(synth, pitch, pace * (BEATS - beat), 0.075)
      },
    },
    {
      name: "bass",
      heard: between(0.4, 0.7),
      play(synth, { phrase, bar, beat, pace }) {
        if (beat > 0) return
        const [root] = phrase.chords[bar]
        bass(synth, pitchOf(root) / 2, pace * 5, 0.17)
      },
    },
    {
      name: "flute",
      heard: between(0.7, 1),
      play(synth, moment) {
        const note = noteAt(moment.phrase.over ?? [], moment)
        if (note) flute(synth, note.pitch, note.beats * moment.pace, 0.07)
      },
    },
  ],
}
