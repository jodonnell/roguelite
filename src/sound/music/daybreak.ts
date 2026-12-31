import { hold, pulse, tune } from "./hands"
import type { Piece } from "./piece"
import { DOWN, LATE, ROUND } from "./theme"

const always = () => 1

/**
 * The title. It is still night in the window, and there is one piano. As the sun rises
 * in there the others come in, one after the other, and it grows for two minutes.
 */
export const daybreak: Piece = {
  pace: 60 / 60 / 4,
  sway: [1.01, 1, 1, 1.02],
  fights: [0],
  landing: 0,
  round: ROUND,
  chords: DOWN,
  parts: [
    tune({
      name: "piano round",
      on: "piano",
      line: ROUND,
      loud: 0.5,
      rings: 3.5,
      heard: always,
    }),
    hold({
      name: "piano left",
      on: "piano",
      chords: DOWN,
      which: [0, 1],
      loud: 0.42,
      joins: [1, 4],
      heard: always,
    }),
    hold({
      name: "violas",
      on: "violas",
      chords: DOWN,
      which: [3],
      loud: 0.42,
      joins: [3, 8],
      heard: always,
    }),
    tune({
      name: "violins",
      on: "violins",
      line: LATE,
      loud: 0.55,
      joins: [6, 16],
      heard: always,
    }),
    hold({
      name: "deep",
      on: "deep",
      chords: DOWN,
      which: [0],
      loud: 0.62,
      joins: [9, 18],
      heard: always,
    }),
    pulse({
      name: "celli pulse",
      on: "celli",
      chords: DOWN,
      which: [1, 2],
      marks: ["X.x.x.x.X.x.x.x."],
      loud: 0.8,
      joins: [14, 26],
      heard: always,
    }),
    tune({
      name: "violins high",
      on: "violins",
      line: LATE,
      part: 2,
      loud: 0.5,
      joins: [20, 30],
      heard: always,
    }),
  ],
}
