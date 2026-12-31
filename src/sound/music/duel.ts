import { subs, type Talk, talks } from "./basses"
import {
  breaks,
  buildUp,
  calmDrums,
  fallingApart,
  type Groove,
  landings,
  rides,
  rolls,
} from "./drums"
import { ripples, stabs, tune } from "./hooks"
import { between, type Line, type Mood, type Piece } from "./piece"

const HOOK: Line = [
  "D4 . . D4 . . F4 .",
  "Eb4 - - D4 - - . .",
  "D4 . . D4 . . A4 .",
  "G4 - - F4 - - Eb4 .",
  "D4 . . D4 . . F4 .",
  "Bb4 - - A4 - - . .",
  "G4 . . G4 . . F4 .",
  "Eb4 - - - C4 - - .",
]
/** The hook of the castle's own light, which won't be put out. */
const OVER: Line = [
  "D5 - - A4 - - C5 -",
  "Bb4 - - - - - - .",
  "D5 - - A4 - - F5 -",
  "Eb5 - - - - - - .",
  "D5 - - F5 - - A5 -",
  "Bb5 - - - A5 - - .",
  "G5 - - D5 - - F5 -",
  "Eb5 - - - C5 - - .",
]
const CHORDS: Piece["chords"] = [
  ["D3", "A3", "D4", "F4"],
  ["Eb3", "G3", "Bb3", "D4"],
  ["D3", "A3", "D4", "F4"],
  ["Eb3", "G3", "Bb3", "Eb4"],
  ["D3", "A3", "D4", "F4"],
  ["Bb2", "F3", "Bb3", "D4"],
  ["G2", "G3", "Bb3", "D4"],
  ["C3", "G3", "C4", "Eb4"],
]
const LOW: Line = [
  "D2 - - D2 - - D2 -",
  "Eb2 - - D2 - - . .",
  "D2 - - D2 - - F1 -",
  "Eb2 - - - - - C2 -",
  "D2 - - D2 - - D2 -",
  "Bb1 - - A1 - - . .",
  "G1 - - G1 - - F1 -",
  "Eb2 - - - C2 - - -",
]
const LOWER: Line = [
  "D2 . D2 . D2 - F1 .",
  "Eb2 . Eb2 . D2 - - .",
  "D2 . D2 . D2 - A1 .",
  "Eb2 . Eb2 . C2 - - .",
  "D2 . D2 . D2 - F1 .",
  "Bb1 . Bb1 . A1 - - .",
  "G1 . G1 . G1 - F1 .",
  "Eb2 . Eb2 . C2 - C2 -",
]
const DRONE: Line = ["D1 - - - - - - -", "- - - - - - - ."]

/** Heavier than all others: it stamps. */
const STAMPING: Groove = {
  kick: [
    "X.....X...X.....",
    "X..X......X...x.",
    "X.....X...X.....",
    "X..X...X..X.....",
  ],
  snare: [
    "....X.......X..g",
    "....X..g.g..X...",
    "....X.......X..g",
    "..g.X....g..X.xx",
  ],
  hat: [
    "o...o...o...o...",
    "o...o...o...o...",
    "o...o...o...o...",
    "o...o...o.x.x.x.",
  ],
}
/** Twice as many hits, once the fight has turned. */
const RAGING: Groove = {
  kick: [
    "X.X...X...X..X..",
    "X..X..X...X.....",
    "X.X...X...X..X..",
    "X..X..X.X.X.....",
  ],
  snare: [
    ".g..X..g.g..X.gg",
    ".g..X.g..g.gX..g",
    ".g..X..g.g..X.gg",
    ".g..X.g.x..xX.xr",
  ],
  hat: [
    "x.x.o.x.x.x.o.x.",
    "x.x.o.x.x.x.o.x.",
    "x.x.o.x.x.x.o.x.",
    "x.x.o.x.x.o.o.x.",
  ],
}
const CORNERED: Groove = {
  kick: [
    "X..X..X..X..X.X.",
    "X..X..X...X..X..",
    "X..X..X..X..X.X.",
    "X.X.X.X...X.....",
  ],
  snare: [
    "..g.X.g..g..X..g",
    ".g..X..x.g..X.gg",
    "..g.X.g..g..X..g",
    ".g..X..x..x.X.rr",
  ],
  hat: RAGING.hat,
}

const HEAVY: Talk = [
  "y-----w---..b-b-",
  "r-----y-----....",
  "y-----w---..c---",
  "r-----------b-b-",
]
const HEAVIER: Talk = [
  "b-..b-..y---b-c-",
  "w---b-..c-----b-",
  "b-..b-..y---b-c-",
  "r---b-b-w-----b-",
]
const TORN: Talk = [
  "c-----y---c---b-",
  "b-b-w-----r---b-",
  "c-----y---w---b-",
  "b-b-b-b-r-----c-",
]

const inTurn =
  (from: number, to = from) =>
  ({ phase, turn }: Mood) =>
    phase === "drop" && turn >= from && turn <= to ? 1 : 0
const LAST = 99

/**
 * The boss. It has a drop for each time that the fight turns, and the last of them
 * has the tune in it that was heard all through the castle.
 */
export const duel: Piece = {
  pace: 60 / 176 / 4,
  swing: 0.05,
  hook: HOOK,
  chords: CHORDS,
  parts: [
    breaks([STAMPING], inTurn(0)),
    breaks([RAGING, STAMPING], inTurn(1)),
    breaks([CORNERED, RAGING], inTurn(2, LAST)),
    rolls(
      [
        "..g..g....g...g.",
        "..g....g..g..g..",
        "..g..g....g...g.",
        "..gg...g..g..g..",
      ],
      0.2,
    ),
    rides("x...x...x...x...", 0.45),
    calmDrums(0.35),
    buildUp,
    landings,
    fallingApart(STAMPING),
    subs([LOW], inTurn(0), 0.9),
    subs([LOWER, LOW], inTurn(1, LAST), 0.9),
    subs([DRONE], ({ phase }) => (phase === "calm" ? 0.8 : 0)),
    talks([LOW], [HEAVY], inTurn(0), 1.05),
    talks([LOWER, LOW], [HEAVIER, HEAVY], inTurn(1), 1.1),
    talks([LOWER, LOW], [TORN, HEAVIER], inTurn(2, LAST), 1.12),
    tune({
      name: "bells",
      on: "church",
      line: HOOK,
      loud: 0.5,
      part: 0.5,
      heard: inTurn(0, LAST),
    }),
    tune({
      name: "pipes",
      on: "organ",
      line: HOOK,
      loud: 0.36,
      side: 0.15,
      heard: ({ phase, turn, force }) =>
        phase === "drop"
          ? Math.max(turn > 0 ? 1 : 0, between(0, 0.3)(force))
          : 0,
      plays: (bar) => bar % 16 >= 4,
    }),
    tune({
      name: "glasses",
      on: "harmonicaHigh",
      line: OVER,
      loud: 0.4,
      side: -0.15,
      heard: inTurn(1, LAST),
      plays: (bar) => bar % 16 >= 8,
    }),
    stabs(CHORDS, ["x...............", "..............x."], {
      name: "stabs",
      on: "cracked",
      loud: 0.11,
      rings: 5,
      heard: ({ phase }) => (phase === "drop" ? 1 : phase === "calm" ? 0.7 : 0),
    }),
    ripples(CHORDS, [4, 6, 5, 7, 6, 5], {
      name: "strings",
      on: "harpsichord",
      loud: 0.13,
      heard: inTurn(2, LAST),
    }),
  ],
}
