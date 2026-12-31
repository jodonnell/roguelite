import { subs } from "./basses"
import { calmDrums } from "./drums"
import { ripples, stabs, tune } from "./hooks"
import { between, type Line, type Piece } from "./piece"

const HOOK: Line = [
  "A5 - - E5 - - C5 -",
  "E5 - - - - - G5 -",
  "G5 - - D5 - - B4 -",
  "D5 - - - - - . .",
  "F5 - - C5 - - A4 -",
  "C5 - - - - - E5 -",
  "E5 - D5 - C5 - G4 -",
  "C5 - - - - - . .",
]
const CHORDS: Piece["chords"] = [
  ["F3", "C4", "E4", "A4"],
  ["F3", "C4", "E4", "G4"],
  ["G3", "B3", "D4", "G4"],
  ["G3", "B3", "D4", "F4"],
  ["D3", "A3", "C4", "F4"],
  ["D3", "A3", "C4", "E4"],
  ["C3", "G3", "C4", "E4"],
  ["C3", "G3", "B3", "E4"],
]

/** Where there is treasure, nothing hurries: coins go down into a chest. */
export const treasure: Piece = {
  pace: 60 / 174 / 4,
  swing: 0.12,
  hook: HOOK,
  chords: CHORDS,
  parts: [
    calmDrums(({ color }) => 0.3 + 0.2 * color),
    subs(
      [
        [
          "F1 - - - - - - -",
          "- - - - - - . .",
          "G1 - - - - - - -",
          "- - - - - - . .",
          "D2 - - - - - - -",
          "- - - - - - . .",
          "C2 - - - - - - -",
          "- - - - - - . .",
        ],
      ],
      () => 0.6,
    ),
    stabs(CHORDS, ["x..............."], {
      name: "panes",
      on: "choir",
      loud: 0.16,
      rings: 7.4,
      heard: () => 1,
    }),
    tune({
      name: "music box",
      on: "musicBox",
      line: HOOK,
      loud: 0.36,
      rings: 3,
      heard: () => 1,
    }),
    ripples(CHORDS, [7, 6, 5, 4, 3, 2], {
      name: "coins",
      on: "musicBox",
      loud: 0.13,
      part: 2,
      heard: ({ color }) => 0.4 + 0.6 * color,
    }),
    tune({
      name: "harmonica",
      on: "harmonica",
      line: HOOK,
      loud: 0.2,
      heard: ({ color }) => between(0.3, 1)(color),
      plays: (bar) => bar % 16 >= 8,
    }),
  ],
}
