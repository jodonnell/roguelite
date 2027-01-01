import { sing, type Way } from "../pen"
import type { Music, Written } from "../written"

/*
 * The Quiet Floor. Two whisper close to one's ear, with hands that don't tremble, and leave
 * time to listen in between. Each time they dare to say a little more, until somebody
 * says hush in the middle of a word. Much later they begin again, lower.
 */
const WHISPERS: Way = [
  [0, 0.09],
  [50, 0.12],
  [96, 0.16],
  [128, 0.17],
  [150, 0.34],
  [154, 0.11],
  [206, 0.07],
]
/** So softly played it is dark, and so near that it is heard all the same. */
const NEAR = {
  starts: { bites: 0.4, breath: 0.03 },
  ends: { lifts: 0.6 },
  all: { trembles: 0.08 },
  swell: 0.3,
  leaves: 0.25,
} as const
const HUSHED = { ...NEAR, ends: { lifts: 0.07 }, leaves: 1 } as const

/** Each thing that is said: from when on, and what. */
const says = (
  ...all: readonly (readonly [from: number, text: string])[]
): Written[] => all.flatMap(([from, text]) => sing(from, text, WHISPERS, NEAR))

/** The dark between the shelves, which comes and goes. */
const dark = (from: number, text: string, loud: number): Written[] =>
  sing(
    from,
    text,
    [
      [from, loud * 0.4],
      [from + 5, loud],
      [from + 12, loud * 0.6],
    ],
    { starts: { bites: 2 }, ends: { lifts: 1.8 }, all: { trembles: 0.1 } },
  )

export const quietFloor: Music = {
  pace: 52,
  far: 0.26,
  lines: {
    viola: {
      group: "viola",
      level: 1.5,
      notes: [
        ...says(
          [1, "D4:3 C4:1.5 D4:5"],
          [24, "D4:2 C4:1 D4:1 Eb4:2 C4:5"],
          [50, "D4:2 C4:1 D4:1 F4:3 Eb4:1 C4:2 D4:5"],
          [74, "Eb4:2 D4:1 C4:1 D4:3 Bb3:2 C4:5"],
          [97, "F4:2 Eb4:1 F4:1 G4:4 F4:1 Eb4:2 D4:5"],
        ),
        ...sing(
          132,
          "D4:1.5 C4:0.5 D4:1 F4:1.5 Eb4:0.5 F4:1 G4:1.5 F4:0.5 G4:1 Ab4:1.5 G4:0.5 Ab4:1 Bb4:1.5 Ab4:0.5 Bb4:1 C5:2",
          WHISPERS,
          HUSHED,
        ),
        ...says([172, "D4:3 Eb4:1 D4:1 C4:2 Bb3:6"], [194, "D4:2 C4:1 D4:9"]),
      ],
    },
    cello: {
      group: "cello",
      level: 1.5,
      notes: [
        ...says(
          [12, "G3:3 Ab3:1.5 G3:5"],
          [35, "Bb3:2 Ab3:1 G3:1 F3:2 G3:6"],
          [55, "G3:5 Ab3:1 G3:2 F3:3 Eb3:5"],
          [82, "Ab3:2 G3:1 F3:1 G3:7"],
          [101, "Bb3:3 Ab3:1 Bb3:1 C4:4 Bb3:2 G3:5"],
        ),
        ...sing(
          133.5,
          "G3:1.5 Ab3:0.5 G3:1 Bb3:1.5 Ab3:0.5 Bb3:1 C4:1.5 Bb3:0.5 C4:1 D4:1.5 C4:0.5 D4:1 Eb4:1.5 D4:0.5 Eb4:1.5",
          WHISPERS,
          HUSHED,
        ),
        ...says([157, "G3:3 Ab3:1.5 G3:6"], [182, "Eb3:4 F3:2 G3:10"]),
      ],
    },
    /** A third one has listened to all of it. */
    third: {
      group: "violin",
      level: 1.3,
      notes: [
        ...says([119, "G4:2 Ab4:1 G4:6"]),
        ...sing(
          139,
          "G4:1.5 Ab4:0.5 G4:1 Bb4:1.5 C5:0.5 Bb4:1 D5:1.5 C5:0.5 D5:1 Eb5:1",
          WHISPERS,
          HUSHED,
        ),
      ],
    },
    floor: {
      group: "celli",
      level: 1.3,
      notes: [
        ...dark(23, "G2:10", 0.1),
        ...dark(37, "C2:11", 0.11),
        ...dark(56, "Eb2:12", 0.12),
        ...dark(78, "C2:13", 0.12),
        ...dark(99, "Bb2:7 Eb2:10", 0.14),
        ...dark(120, "G2:9", 0.13),
        ...sing(
          132,
          "Eb2:8 F2:8.5",
          [
            [132, 0.07],
            [149, 0.26],
          ],
          { ...HUSHED, starts: { bites: 1.4 } },
        ),
        ...dark(160, "G2:9", 0.12),
        ...dark(174, "C2:10", 0.12),
        ...dark(188, "G2:16", 0.1),
      ],
    },
  },
  deep: [
    [23, "G1", 10, [0.02, 0.09, 0.05]],
    [37, "C2", 11, [0.03, 0.1, 0.05]],
    [56, "Eb1", 12, [0.03, 0.12, 0.06]],
    [78, "C2", 13, [0.03, 0.11, 0.05]],
    [106, "Eb1", 10, [0.04, 0.13, 0.05]],
    [140, "F1", 9, [0.05, 0.16, 0.16]],
    [160, "G1", 9, [0.03, 0.1, 0.04]],
    [188, "G1", 15, [0.03, 0.1, 0.02]],
  ],
  ground: [
    [0, "G2"],
    [37, "C2"],
    [50, "G2"],
    [56, "Eb2"],
    [76, "C2"],
    [97, "Bb2"],
    [106, "Eb2"],
    [118, "G2"],
    [132, "Eb2"],
    [140, "F2"],
    [150, "G2"],
    [172, "C2"],
    [184, "G2"],
  ],
}
