import { hold, tune } from "./hands"
import type { Piece } from "./piece"
import { DOWN, LATE, ROUND } from "./theme"

const always = () => 1

/** The family's window. Somebody plays next door, and after a while isn't alone. */
export const pages: Piece = {
  pace: 60 / 58 / 4,
  sway: [1.02, 1, 1, 1.04],
  fights: [0],
  landing: 0,
  round: ROUND,
  chords: DOWN,
  parts: [
    tune({
      name: "piano round",
      on: "piano",
      line: ROUND,
      loud: 0.42,
      rings: 3.5,
      breath: [0.9, 1, 1, 0.85],
      heard: always,
      // Every third time only the chords are left.
      plays: (bar) => bar % 36 < 24,
    }),
    hold({
      name: "piano left",
      on: "piano",
      chords: DOWN,
      which: [0, 1],
      loud: 0.36,
      heard: always,
    }),
    hold({
      name: "violas",
      on: "violas",
      chords: DOWN,
      which: [3],
      loud: 0.34,
      joins: [7, 12],
      heard: always,
    }),
    tune({
      name: "cello",
      on: "cello",
      line: LATE,
      part: 0.5,
      loud: 0.42,
      joins: [11, 14],
      heard: always,
      plays: (bar) => bar % 24 >= 12,
    }),
  ],
}
