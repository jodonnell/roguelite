import type { Music } from "../written"
import { sing, strokes, type Way } from "./pen"

/*
 * For a lord. One note is there from the first moment, and doesn't let go: a D, bowed again
 * and again. All else moves around it, and makes something else of it each time. In
 * each part of the fight its bows are faster, and only in the last one it moves at last.
 */
const NAIL: Way = [
  [0, 0.07],
  [10, 0.19],
  [26, 0.3],
  [28, 0.28],
  [56, 0.46],
  [60, 0.48],
  [68, 0.5],
  [80, 0.84],
  [84, 0.6],
  [90, 0.03],
]
const SONG: Way = [
  [0, 0.2],
  [20, 0.34],
  [27, 0.26],
  [28, 0.3],
  [50, 0.48],
  [59, 0.42],
  [60, 0.52],
  [72, 0.74],
  [80, 1],
  [84, 0.72],
  [90, 0.08],
]
const part = (way: Way, much: number): Way =>
  way.map(([at, loud]) => [at, loud * much])

/** Each time it is a little shorter, until it is a shiver. */
const nail = (from: number, to: number, every: number, notes = "D4") =>
  strokes({
    from,
    to,
    every,
    tones: [[from, notes]],
    way: NAIL,
    weights: WEIGHTS[every],
  })
const THIRD = 1 / 3
const WEIGHTS: Readonly<Record<number, readonly number[]>> = {
  1: [1.1, 0.9],
  0.5: [1.15, 0.8, 0.95, 0.8],
  [THIRD]: [1.2, 0.75, 0.8],
  0.25: [1.2, 0.72, 0.85, 0.72],
}
/** Where it goes in the end: up by three steps, one of them too far. */
const MOVES = [
  [60, "D"],
  [68, "Eb"],
  [72, "F"],
  [76, "G"],
  [82, "F#"],
] as const
const moves = (octave: number) =>
  MOVES.map(([beat, note]) => [beat, `${note}${octave}`] as const)
const shivers = (from: number, octave: number) =>
  strokes({
    from,
    to: 84,
    every: 0.25,
    tones: moves(octave),
    weights: WEIGHTS[0.25],
    way: NAIL,
  })
const LOW = [
  [0, "G2"],
  [12, "F2"],
  [20, "Eb2"],
  [28, "G2"],
  [36, "C2"],
  [44, "Bb2"],
  [52, "Eb2"],
  [57, "D2"],
  [60, "G2"],
  [68, "C2"],
  [72, "Bb2"],
  [76, "Eb2"],
  [82, "D2"],
  [84, "G2"],
] as const

export const oneNote: Music = {
  pace: 60,
  far: 0.3,
  lines: {
    /** One player has it all the time: three would never be so stubborn. */
    nail: {
      group: "viola",
      level: 1.5,
      notes: [
        ...nail(0, 12, 1),
        ...nail(12, 28, 0.5),
        ...nail(28, 60, THIRD),
        ...shivers(60, 4),
        ...nail(84, 88, 1),
      ],
    },
    nailAbove: {
      group: "violin",
      level: 1,
      notes: [...nail(44, 60, THIRD, "D5"), ...shivers(60, 5)],
    },
    nailOfAll: {
      group: "violas",
      level: 0.6,
      notes: [...nail(36, 60, THIRD), ...shivers(60, 4)],
    },
    /** It reaches up out of the depth, and sinks back. */
    cello: {
      group: "cello",
      level: 0.95,
      breaths: [3.6],
      notes: [
        ...sing(
          4,
          "Bb2:1 G3:3 F3:1 D3:2.5 -:0.5 C3:1 A3:3 G3:1 Eb3:2.5 -:0.5 D3:1 Bb3:4 A3:1 G3:2",
          SONG,
          { starts: { bites: 0.4 } },
        ),
        ...sing(44, "F3:3 D4:2 C4:1 Bb3:2 G3:3 Bb3:2 A3:3", part(SONG, 0.85), {
          starts: { bites: 0.5 },
        }),
      ],
    },
    song: {
      group: "violins",
      level: 0.66,
      notes: [
        ...sing(
          28,
          "Bb3:1 G4:4 F4:1 D4:2 C4:1 A4:4 G4:1 Eb4:2 D4:1 Bb4:4 A4:1 F4:2 D4:1 C5:3 Bb4:1 A4:2.7",
          SONG,
          { starts: { bites: 0.4 } },
        ),
        ...sing(
          60,
          "Bb4:1 G5:4 F5:1 D5:2 C5:1 A5:2 G5:1 D5:1 Bb5:2 A5:1 Eb5:1 C6:3 Bb5:2 A5:2 G5:4.5",
          SONG,
          {
            starts: { bites: 0.14 },
            ends: { lifts: 1.5 },
            all: { trembles: 1.15 },
          },
        ),
      ],
    },
    seconds: {
      group: "violins",
      level: 0.42,
      notes: sing(
        60,
        "D4:1 Bb4:4 A4:1 G4:2 G4:1 C5:2 Bb4:1 Bb4:1 D5:2 C5:1 Bb4:1 G4:3 G4:2 F#4:2 D4:4.5",
        part(SONG, 0.9),
        { starts: { bites: 0.14 }, ends: { lifts: 1.5 } },
      ),
    },
    /** They change what the note is, without touching it. */
    floor: {
      group: "celli",
      level: 0.55,
      notes: sing(
        3.5,
        "G2:8.5 F2:8 Eb2:8 G2:8 C2:8 Bb2:8 Eb2:5 D2:3 G2:8 C2:4 Bb2:4 Eb2:6 D2:2 G2:5",
        part(SONG, 0.72),
        { starts: { bites: 1.4 }, ends: { lifts: 1.6 }, swell: 0.2 },
      ),
    },
    middle: {
      group: "celli",
      level: 0.42,
      notes: sing(
        28,
        "D3:8 Eb3:8 F3:8 G3:5 F#3:3 D3:4 Bb3:4 G3:4 F3:4 Bb3:6 A3:2 Bb3:4.5",
        part(SONG, 0.75),
        { starts: { bites: 1 }, ends: { lifts: 1.5 } },
      ),
    },
    lowBows: {
      group: "celli",
      level: 1,
      notes: strokes({
        from: 44,
        to: 84,
        every: 0.5,
        tones: LOW,
        weights: [1.2, 0.74, 0.95, 0.74],
        way: [
          [44, 0.05],
          [58, 0.26],
          [60, 0.4],
          [80, 0.76],
          [84, 0.6],
        ],
      }),
    },
  },
  deep: [
    [20, "Eb1", 8, [0.03, 0.16, 0.1]],
    [28, "G1", 8, [0.08, 0.2, 0.16]],
    [52, "Eb1", 5, [0.16, 0.28, 0.24]],
    [57, "D1", 3, [0.24, 0.28, 0.26]],
    [60, "G1", 8, [0.26, 0.36, 0.36]],
    [68, "C2", 4, [0.36, 0.46, 0.44]],
    [72, "Bb1", 4, [0.44, 0.52, 0.5]],
    [76, "Eb1", 6, [0.54, 0.72, 0.7]],
    [82, "D1", 2, [0.7, 0.72, 0.66]],
    [84, "G1", 5, [0.6, 0.34, 0.03]],
  ],
  ground: LOW,
}
