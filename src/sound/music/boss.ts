import { pitchOf } from "../scale"
import { bell } from "../synth"
import { bass, drum, horn, lute, shaker, tap } from "./instruments"
import { BEATS, between, noteAt, type Piece } from "./piece"

/** What it feels once its bell has cracked further, and once more. See `score.ts`. */
const SECOND = 1 / 3
const THIRD = 2 / 3
/** From here on, a part is heard as soon as the boss has cracked. */
const since = (crack: number) => (gone: number) => (gone < crack ? 0 : 1)
/** A bar here goes three and four, against the drums' four and three. */
const TOLLS = [0, 3]

/**
 * The fight in the bell chamber. It goes by how the boss is doing,
 * not by color, which there is none of until the very end. With each crack others
 * join in, and it gets faster.
 */
export const boss: Piece = {
  pace: 0.165,
  hurries: (gone) => (gone < SECOND ? 1 : gone < THIRD ? 0.94 : 0.88),
  phrases: [
    {
      tune: [
        "D2 - D3 - A2 C3 D3",
        "D2 - D3 - Eb3 D3 C3",
        "Eb2 - Eb3 - Bb2 C3 Eb3",
        "D2 - D3 - C3 A2 Ab2",
      ],
      over: [
        "A4 - - - Bb4 - -",
        "A4 - - - F4 - -",
        "G4 - - - Bb4 - -",
        "D5 - C5 - A4 - -",
      ],
      chords: [
        ["D4", "A4", "D5", "F5"],
        ["D4", "A4", "D5", "F5"],
        ["Eb4", "Bb4", "Eb5", "G5"],
        ["D4", "A4", "C5", "F5"],
      ],
    },
    {
      tune: [
        "G2 - G3 - D3 F3 G3",
        "F2 - F3 - C3 Eb3 F3",
        "Eb2 - Eb3 - Bb2 G2 Eb2",
        "A2 - A2 - A3 G3 Eb3",
      ],
      over: [
        "D5 - - - Eb5 - -",
        "C5 - - - A4 - -",
        "Bb4 - G4 - Bb4 - -",
        "C#5 - - - E5 - -",
      ],
      chords: [
        ["G4", "Bb4", "D5", "G5"],
        ["F4", "A4", "C5", "F5"],
        ["Eb4", "G4", "Bb4", "Eb5"],
        ["E4", "A4", "C#5", "G5"],
      ],
    },
  ],
  parts: [
    {
      name: "drums",
      heard: () => 1,
      play(synth, { bar, beat }) {
        if (beat === 0 || beat === 4) drum(synth, 0.4, 58)
        if (beat === 2) drum(synth, 0.26, 82)
        if (beat === 3 || beat === 6) tap(synth, 0.09)
        if (bar === 3 && beat > 3) drum(synth, 0.16 + beat * 0.025, 96)
      },
    },
    {
      name: "bass",
      heard: () => 1,
      play(synth, moment) {
        const note = noteAt(moment.phrase.tune, moment)
        if (!note) return
        const seconds = note.beats * moment.pace
        bass(synth, note.pitch, seconds * 1.1, 0.26)
        horn(synth, note.pitch * 2, seconds * 0.6, 0.05)
      },
    },
    {
      name: "bell",
      heard: () => 1,
      play(synth, { bar, beat }) {
        if (bar > 0 || beat > 0) return
        const pitch = pitchOf("D4")
        bell(synth, { pitch, length: 3, loud: 0.12, bent: 0.018 })
      },
    },
    {
      name: "horn",
      heard: since(SECOND),
      play(synth, moment) {
        const note = noteAt(moment.phrase.over ?? [], moment)
        if (note) horn(synth, note.pitch, note.beats * moment.pace, 0.11)
      },
    },
    {
      name: "strings",
      heard: between(SECOND, 0.5),
      play(synth, { phrase, bar, beat, pace }) {
        const pitch = pitchOf(phrase.chords[bar][(beat * 3) % 4])
        const loud = beat === 0 || beat === 4 ? 0.1 : 0.06
        lute(synth, pitch, pace * 1.6, loud)
        const half = { ...synth, at: synth.at + pace / 2 }
        lute(half, pitch, pace, loud * 0.6)
        shaker(half, 0.03)
      },
    },
    {
      name: "great drum",
      heard: since(THIRD),
      play(synth, { bar, beat }) {
        if (TOLLS.includes(beat)) drum(synth, 0.42, 41)
        if (bar % 2 > 0 && beat === 5) drum(synth, 0.26, 52)
      },
    },
    {
      name: "choir of bells",
      heard: since(THIRD),
      play(synth, { phrase, bar, beat, pace }) {
        if (beat !== 0 && beat !== 4) return
        const pitch = pitchOf(phrase.chords[bar][beat === 0 ? 3 : 2])
        const length = BEATS * pace * 0.8
        bell(synth, { pitch, length, loud: 0.07, bent: 0.01 })
      },
    },
  ],
}
