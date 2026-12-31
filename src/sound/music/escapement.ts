import { bandOf } from "./band"
import type { Groove } from "./drums"
import type { Line, Piece } from "./piece"

const HOOK: Line = [
  "A4 . C5 . E5 . D5 C5 B4 . C5 . A4 . E4 .",
  "A4 - - . . . E4 G4 A4 - . . B4 . C5 .",
  "F4 . A4 . C5 . B4 A4 G4 . A4 . F4 . C4 .",
  "G4 - - . B4 - . . D5 - . . B4 . G4 .",
  "A4 . C5 . E5 . D5 C5 B4 . C5 . A4 . E4 .",
  "E5 - - . . . D5 C5 D5 - . . C5 . B4 .",
  "C5 . A4 . F4 . A4 . C5 . F5 . E5 . D5 .",
  "E5 - - . B4 - . . E4 - - - . . . .",
]
const OVER: Line = [
  "E5 - - - A5 - G5 -",
  "E5 - - - - - - .",
  "F5 - - - C5 - A5 -",
  "G5 - - - - - - .",
  "E5 - - - A5 - C6 -",
  "B5 - - - G5 - - .",
  "A5 - - - F5 - A5 -",
  "G5 - - - E5 - - .",
]
const CHORDS: Piece["chords"] = [
  ["A3", "C4", "E4", "G4"],
  ["A3", "C4", "E4", "A4"],
  ["F3", "A3", "C4", "E4"],
  ["G3", "B3", "D4", "F4"],
  ["A3", "C4", "E4", "G4"],
  ["A3", "C4", "E4", "B4"],
  ["F3", "A3", "C4", "F4"],
  ["E3", "B3", "D4", "G4"],
]

const TICKING: Groove = {
  kick: [
    "X.......x.X.....",
    "X.....X...X.....",
    "X.......x.X.....",
    "X.X.......X..x..",
  ],
  snare: [
    "....X..g....X..g",
    "..g.X....g..X...",
    "....X..g....X.gg",
    "....X..g.g..X..g",
  ],
  hat: [
    "x...x...x...x...",
    "x...x...x...x.o.",
    "x...x...x...x...",
    "x...x.o.x...x.x.",
  ],
}
const SPRUNG: Groove = {
  kick: [
    "X..X......X.....",
    "X..X......x..X..",
    "X..X......X.....",
    "x.X...X...X.....",
  ],
  snare: [
    ".g..X..gg...X.g.",
    ".g..X..g..g.X..g",
    ".g..X..gg...X.g.",
    "..g.X....g.gX.xr",
  ],
  hat: [
    "x.x.x.x.x.x.x.x.",
    "x.x.x.x.x.x.x.o.",
    "x.x.x.x.x.x.x.x.",
    "x.o.x.x.x.x.x.x.",
  ],
}
const GLIDING: Groove = {
  kick: [
    "X.........X.....",
    "X.....x...X.....",
    "X.........X.....",
    "X.........x..x..",
  ],
  snare: [
    "....x.......x..g",
    "....x..g....x...",
    "....x.......x..g",
    "....x..g.g..x...",
  ],
  hat: [
    "x.x.x.x.x.x.x.x.",
    "x.x.x.x.x.x.x.o.",
    "x.x.x.x.x.x.x.x.",
    "x.x.x.o.x.x.x.x.",
  ],
}

/** The inside of a clock that has had enough of being on time. */
export const escapement: Piece = {
  pace: 60 / 176 / 4,
  swing: 0.04,
  hook: HOOK,
  chords: CHORDS,
  parts: [
    ...bandOf({
      chords: CHORDS,
      hook: HOOK,
      over: OVER,
      lead: ["harpsichord", 0.72],
      soft: ["harpsichord", 0.42],
      stab: ["harmonica", 0.1, ["..........x.....", "......x........."]],
      ripple: [0, 2, 5, 3, 6, 3, 5, 2],
      basses: [
        [
          "A1 . . A1 . . A1 .",
          "A1 - . . G1 - A1 .",
          "F1 . . F1 . . F1 .",
          "G1 - . . B1 - G1 .",
          "A1 . . A1 . . A1 .",
          "A1 - . . C2 - A1 .",
          "F1 . . F1 . . F1 .",
          "E1 - . . E1 - G1 .",
        ],
        [
          "A1 - - - - - E1 G1",
          "A1 - - - - - - .",
          "F1 - - - - - E1 F1",
          "G1 - - - - - - .",
          "A1 - - - - - E1 G1",
          "A1 - - - C2 - - .",
          "F1 - - - - - E1 F1",
          "E1 - - - B1 - G1 .",
        ],
      ],
      ground: [
        "A1 - - - - - - -",
        "- - - - - - . .",
        "F1 - - - - - - -",
        "G1 - - - - - . .",
        "A1 - - - - - - -",
        "- - - - - - . .",
        "F1 - - - - - - -",
        "E1 - - - - - . .",
      ],
      words: [
        [
          "b-....b-....y---",
          "w---....b-b-c---",
          "b-....b-....y---",
          "c-----..r-----..",
        ],
        [
          "y-----b-..w---b-",
          "y-----b-..c-----",
          "y-----b-..w---b-",
          "b-b-b-..r-----b-",
        ],
      ],
      grooves: [TICKING, SPRUNG],
      brightGrooves: [GLIDING],
      roll: [
        "..g..gg..g.g..g.",
        "..g..g.g..g..gg.",
        "..g..gg..g.g..g.",
        "..gg..gg..g..g..",
      ],
      ride: "x...x...x...x...",
    }),
    {
      name: "clockwork",
      heard: ({ phase, color }) =>
        phase === "apart" ? 0 : phase === "calm" ? 0.5 + 0.5 * color : 0.6,
      play(stage, at, { step, mood: { phase } }, loud) {
        const every = phase === "calm" ? 4 : 2
        if (step % every > 0) return
        const isTick = (step / every) % 2 === 0
        const rate = isTick ? 1 : 0.76
        const side = isTick ? 0.4 : -0.4
        stage.hit(at, "drums", "tick", { loud: 0.13 * loud, rate, side })
      },
    },
  ],
}
