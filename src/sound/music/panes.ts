import { bandOf } from "./band"
import type { Groove } from "./drums"
import type { Line, Piece } from "./piece"

const HOOK: Line = [
  "D5 - - A4 - - C5 -",
  "A4 - - - - - F4 G4",
  "A4 - - C5 - - F5 -",
  "E5 - - - - C5 - -",
  "G5 - - E5 - - C5 -",
  "D5 - - - - - C5 D5",
  "B4 - - D5 - - F5 -",
  "E5 - - C5 - - A4 -",
]
const OVER: Line = [
  ". . F5 . . . A5 .",
  ". . F5 . E5 . D5 .",
  ". . A5 . . . C6 .",
  ". . A5 . G5 . F5 .",
  ". . G5 . . . C6 .",
  ". . E5 . G5 . C6 .",
  ". . B5 . . . D6 .",
  ". . C6 . A5 . E5 .",
]
const CHORDS: Piece["chords"] = [
  ["D3", "A3", "C4", "F4"],
  ["D3", "A3", "C4", "F4"],
  ["F3", "A3", "C4", "G4"],
  ["F3", "A3", "C4", "E4"],
  ["C3", "G3", "C4", "E4"],
  ["C3", "G3", "D4", "E4"],
  ["G3", "B3", "D4", "F4"],
  ["A3", "C4", "E4", "G4"],
]

export const ROLLING: Groove = {
  kick: [
    "X..x......X.....",
    "X.........X..x..",
    "X..x......X.....",
    "X.....x...X.....",
  ],
  snare: [
    "....X..g.g..X..g",
    ".g..X..g....X.g.",
    "....X..g.g..X..g",
    ".g..X...g.g.X..x",
  ],
  hat: [
    "x.x.x.x.x.x.x.x.",
    "x.x.x.xgx.x.x.o.",
    "x.x.x.x.x.x.x.x.",
    "x.xgx.x.x.o.x.x.",
  ],
}
const STUMBLING: Groove = {
  kick: [
    "X.....x..x......",
    "X..x......X.....",
    "X.....x..x...x..",
    "X..x..x...X.....",
  ],
  snare: [
    "....X.g....gX..g",
    ".gg.X..g.g..X...",
    "....X.g....gX.g.",
    "..g.X....x.gX.gr",
  ],
  hat: [
    "o...x.x.o...x.x.",
    "x.x.x.x.o...x.x.",
    "o...x.x.o...x.x.",
    "x.x.x.x.x.x.x.o.",
  ],
}
const LIQUID: Groove = {
  kick: [
    "X.........X.....",
    "X.........x..x..",
    "X.........X.....",
    "X..x......X.....",
  ],
  snare: [
    "....x..g....x...",
    "....x..g.g..x..g",
    "....x..g....x...",
    "....x....g.gx.g.",
  ],
  hat: [
    "x.xgx.xgx.xgx.xg",
    "x.xgx.xgx.xgx.o.",
    "x.xgx.xgx.xgx.xg",
    "x.xgx.xgx.o.x.xg",
  ],
}

/** Light in a window, at a run: what the family hums, on the rims of glasses. */
export const panes: Piece = {
  pace: 60 / 174 / 4,
  swing: 0.1,
  hook: HOOK,
  chords: CHORDS,
  parts: bandOf({
    chords: CHORDS,
    hook: HOOK,
    over: OVER,
    lead: ["harmonica", 0.5],
    soft: ["harmonicaHigh", 0.42],
    stab: ["organ", 0.1, ["......x.........", "...x......x....."]],
    ripple: [4, 5, 7, 6, 5, 7, 4, 5, 7, 6, 5, 7],
    basses: [
      [
        "D2 - - . D2 - F1 -",
        "D2 - - - - . A1 C2",
        "F1 - - . F1 - A1 -",
        "F1 - - - - . E1 F1",
        "C2 - - . C2 - G1 -",
        "C2 - - - - . B1 C2",
        "G1 - - . G1 - B1 -",
        "A1 - - G1 - - E1 -",
      ],
      [
        "D2 - - - - - - -",
        "D2 - - D2 - - F1 -",
        "F1 - - - - - - -",
        "F1 - - F1 - - G1 -",
        "C2 - - - - - - -",
        "C2 - - C2 - - A1 -",
        "G1 - - - - - - -",
        "A1 - A1 - C2 - E1 -",
      ],
    ],
    ground: [
      "D2 - - - - - - -",
      "- - - - - - . .",
      "F1 - - - - - - -",
      "- - - - - - . .",
      "C2 - - - - - - -",
      "- - - - - - . .",
      "G1 - - - - - - -",
      "A1 - - - - - . .",
    ],
    words: [
      [
        "m-----y---b-w---",
        "m-----c-----b-b-",
        "m-----y---b-w---",
        "r-----y---c-----",
      ],
      [
        "b-.b-.y-----b-w-",
        "b-.b-.c-----r---",
        "b-.b-.y-----b-w-",
        "w-----b-b-c-----",
      ],
    ],
    grooves: [ROLLING, STUMBLING],
    brightGrooves: [LIQUID],
    roll: [
      "..g..g....g..gg.",
      "..g..gg...g...g.",
      "..g..g....g..gg.",
      "..gg.g....g..g..",
    ],
    ride: "x.x.x.x.x.x.x.x.",
  }),
}
