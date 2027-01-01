import type { Music } from "../written"
import { sing, type Way } from "./pen"

/*
 * The Quiet Floor. Two whisper close to one's ear, with hands that don't tremble. Each
 * time they dare to say a little more, until somebody says hush in the middle of a word.
 */
const WHISPERS: Way = [
  [0, 0.08],
  [16, 0.11],
  [28, 0.13],
  [40, 0.17],
  [49, 0.3],
  [51, 0.07],
  [60, 0.05],
]
/** So softly played it is dark, and so near that it is heard all the same. */
const NEAR = {
  starts: { bites: 0.35, breath: 0.03 },
  ends: { lifts: 0.5 },
  all: { trembles: 0.08 },
  swell: 0.3,
  leaves: 0.25,
} as const
const HUSHED = { ...NEAR, ends: { lifts: 0.07 }, leaves: 1 } as const

export const quietFloor: Music = {
  pace: 52,
  far: 0.26,
  lines: {
    viola: {
      group: "viola",
      level: 1.5,
      notes: [
        ...sing(
          1,
          "D4:2 C4:1 D4:3 -:9 D4:1.5 C4:0.5 D4:1 Eb4:1 C4:3 -:5 D4:1.5 C4:0.5 D4:1 F4:1.5 Eb4:0.5 C4:1 D4:3.5",
          WHISPERS,
          NEAR,
        ),
        ...sing(
          40,
          "D4:1 C4:0.5 D4:0.5 F4:1 Eb4:0.5 F4:0.5 G4:1 F4:0.5 G4:0.5 Ab4:1 G4:0.5 Ab4:0.5 Bb4:1.5",
          WHISPERS,
          HUSHED,
        ),
      ],
    },
    cello: {
      group: "cello",
      level: 1.5,
      notes: [
        ...sing(
          7.5,
          "G3:2 Ab3:1 G3:3 -:8 Bb3:1.5 Ab3:0.5 G3:1 F3:1 G3:3 -:5 Bb3:1.5 Ab3:0.5 G3:1 Ab3:1.5 F3:0.5 G3:2",
          WHISPERS,
          NEAR,
        ),
        ...sing(
          41,
          "G3:1 Ab3:0.5 G3:0.5 Bb3:1 Ab3:0.5 Bb3:0.5 C4:1 Bb3:0.5 C4:0.5 D4:1 C4:0.5 D4:2",
          WHISPERS,
          HUSHED,
        ),
        ...sing(53, "G3:1.5 Ab3:1 G3:4", WHISPERS, NEAR),
      ],
    },
    /** The dark between the shelves. */
    floor: {
      group: "celli",
      level: 1.3,
      notes: [
        ...sing(
          14,
          "G2:10 -:2 C2:12",
          [
            [14, 0.04],
            [20, 0.1],
            [24, 0.05],
            [32, 0.12],
            [38, 0.06],
          ],
          {
            starts: { bites: 2 },
            ends: { lifts: 1.6 },
            all: { trembles: 0.1 },
          },
        ),
        ...sing(
          40,
          "Eb2:5 F2:4.5",
          [
            [40, 0.07],
            [49.5, 0.2],
          ],
          { ...HUSHED, starts: { bites: 1.4 } },
        ),
      ],
    },
  },
  deep: [
    [14, "G1", 10, [0.02, 0.09, 0.05]],
    [26, "C2", 11, [0.03, 0.1, 0.05]],
    [54, "G1", 5, [0.03, 0.1, 0.03]],
  ],
  ground: [
    [0, "G2"],
    [26, "C2"],
    [40, "Eb2"],
    [45, "F2"],
    [50, "G2"],
  ],
}
