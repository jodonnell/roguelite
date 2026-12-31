import { farewell, hold, tune } from "./hands"
import type { Piece } from "./piece"
import { HOME, OPEN } from "./theme"

const always = () => 1

/** Something was left here for whoever comes after. */
export const treasure: Piece = {
  pace: 60 / 60 / 4,
  sway: [1, 1.01],
  fights: [0],
  landing: 0,
  round: HOME,
  chords: OPEN,
  parts: [
    tune({
      name: "piano high",
      on: "piano",
      line: HOME,
      part: 2,
      loud: 0.4,
      rings: 5,
      heard: always,
    }),
    hold({
      name: "piano left",
      on: "piano",
      chords: OPEN,
      which: [0, 1, 2],
      loud: 0.32,
      heard: always,
    }),
    hold({
      name: "violas",
      on: "violas",
      chords: OPEN,
      which: [2, 3],
      loud: 0.34,
      heard: ({ color }) => 0.6 + 0.4 * color,
    }),
    hold({
      name: "violins",
      on: "violins",
      chords: OPEN,
      which: [1],
      part: 4,
      loud: 0.2,
      joins: [2, 6],
      heard: always,
    }),
    farewell(),
  ],
}
