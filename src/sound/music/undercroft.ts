import { bandOf } from "./band"
import type { Groove } from "./drums"
import type { Line, Piece } from "./piece"

const HOOK: Line = [
  "E4 - - G4 - - F4 -",
  "E4 - - - - - . .",
  "E4 - - G4 - - A4 -",
  "B4 - - - A4 - G4 -",
  "C5 - - B4 - - G4 -",
  "A4 - - - - - F4 G4",
  "F4 - - E4 - - D4 -",
  "E4 - - - - - . .",
]
const OVER: Line = [
  ". . . . B5 . G5 .",
  "B5 . . . . . . .",
  ". . . . B5 . C6 .",
  "D6 . . . . . B5 .",
  ". . . . G5 . E5 .",
  "F5 . . . . . A5 .",
  ". . . . A5 . F5 .",
  "G5 . . . B5 . . .",
]
const CHORDS: Piece["chords"] = [
  ["E3", "B3", "E4", "G4"],
  ["E3", "B3", "D4", "G4"],
  ["E3", "B3", "E4", "G4"],
  ["G3", "B3", "D4", "G4"],
  ["C3", "G3", "C4", "E4"],
  ["F3", "A3", "C4", "F4"],
  ["F3", "A3", "C4", "D4"],
  ["E3", "B3", "E4", "G4"],
]

const STALKING: Groove = {
  kick: [
    "X.........X.x...",
    "X......x..X.....",
    "X.........X.x...",
    "X......x..x..x..",
  ],
  snare: [
    "....X..g.g..X...",
    "..g.X....g..X.g.",
    "....X..g.g..X...",
    "..g.X..gg...X.gx",
  ],
  hat: [
    "x.x.x.x.x.x.x.x.",
    "x.x.x.o.x.x.x.x.",
    "x.x.x.x.x.x.x.x.",
    "x.x.x.x.x.o.x.x.",
  ],
}
const CHARGING: Groove = {
  kick: [
    "X.X....X..X.....",
    "X.X.......X..X..",
    "X.X....X..X.....",
    "X..X..X...X.....",
  ],
  snare: [
    "....X..g.g..X.gg",
    ".g..X.g..g..X..g",
    "....X..g.g..X.gg",
    ".g..X..x..x.X.xr",
  ],
  hat: [
    "o...o...o...o...",
    "o...o...o...o.x.",
    "o...o...o...o...",
    "o...o.x.o...x.x.",
  ],
}
const LIFTED: Groove = {
  kick: [
    "X.........X.....",
    "X..x......X.....",
    "X.........X.....",
    "X.........X..x..",
  ],
  snare: [
    "....x..g....x..g",
    "....x.......x...",
    "....x..g....x..g",
    "....x..g.g..x.g.",
  ],
  hat: [
    "x.xgx.x.x.xgx.x.",
    "x.xgx.x.x.xgx.o.",
    "x.xgx.x.x.xgx.x.",
    "x.xgx.o.x.xgx.x.",
  ],
}

/** Under the chapel, where the organ has its cellar and the bells their echo. */
export const undercroft: Piece = {
  pace: 60 / 172 / 4,
  swing: 0.13,
  hook: HOOK,
  chords: CHORDS,
  parts: bandOf({
    chords: CHORDS,
    hook: HOOK,
    over: OVER,
    lead: ["church", 0.68],
    soft: ["harmonica", 0.45],
    stab: ["organ", 0.17, ["..x.....x.......", "..x........x...."]],
    ripple: [4, 6, 5, 7, -1, 6, 5, -1],
    basses: [
      [
        "E1 - - - - - . E1",
        "E1 - G1 - - . F1 -",
        "E1 - - - - - . E1",
        "G1 - - - A1 - B1 -",
        "C2 - - - - - . C2",
        "F1 - - - - . G1 -",
        "F1 - - - D1 - - -",
        "E1 - - - - . B1 -",
      ],
      [
        "E1 . E1 - . E1 G1 -",
        "E1 - - - - . D1 -",
        "E1 . E1 - . E1 A1 -",
        "G1 - - - - . B1 -",
        "C2 . C2 - . C2 B1 -",
        "F1 - - - - . A1 -",
        "F1 . F1 - . F1 D1 -",
        "E1 - - B1 - - E1 -",
      ],
    ],
    ground: [
      "E1 - - - - - - -",
      "- - - - - - . .",
      "E1 - - - - - - -",
      "G1 - - - - - . .",
      "C2 - - - - - - -",
      "F1 - - - - - . .",
      "F1 - - - - - - -",
      "E1 - - - - - . .",
    ],
    words: [
      [
        "m---------w-----",
        "m-----y-----c---",
        "m---------w-----",
        "m-----b-b-c-----",
      ],
      [
        "w---b-b-..y-----",
        "c-----w-----b-b-",
        "w---b-b-..y-----",
        "r-------c-----b-",
      ],
    ],
    grooves: [STALKING, CHARGING],
    brightGrooves: [LIFTED],
    roll: [
      "..g..g....g...g.",
      "..g...gg..gg..g.",
      "..g..g....g...g.",
      "..g...gg..g..g..",
    ],
    ride: "x..x..x.x..x..x.",
  }),
}
