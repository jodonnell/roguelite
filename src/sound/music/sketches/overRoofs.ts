import type { Music } from "../written"
import { sing, type Way } from "./pen"

/*
 * Over the Roofs. Stars far above, slate far below, and nothing in between but one who
 * looks up. High violins stand nearly still. They have an E, which nobody indoors has:
 * that is the cold clear light.
 */
const STARS: Way = [
  [0, 0.05],
  [8, 0.14],
  [24, 0.2],
  [36, 0.34],
  [44, 0.2],
  [54, 0.03],
]
const LOOKS: Way = [
  [0, 0.16],
  [20, 0.28],
  [37, 0.56],
  [44, 0.3],
  [54, 0.05],
]
/** Cold hands on thin strings. */
const STILL = {
  starts: { bites: 2.2 },
  ends: { lifts: 2 },
  all: { trembles: 0.22 },
  swell: 0.2,
} as const
const FAR = {
  starts: { bites: 0.8 },
  ends: { lifts: 1.3 },
  all: { trembles: 0.7 },
} as const

export const overRoofs: Music = {
  pace: 50,
  far: 1.35,
  lines: {
    highest: {
      group: "violins",
      level: 0.6,
      notes: sing(0.5, "D6:9 C6:7 D6:8 C6:7 Bb5:6 C6:6 D6:10", STARS, STILL),
    },
    higher: {
      group: "violins",
      level: 0.55,
      notes: sing(4, "A5:5 G5:8 A5:7 G5:8 G5:5 A5:6 A5:9", STARS, STILL),
    },
    high: {
      group: "violins",
      level: 0.5,
      notes: sing(9, "E5:8 F5:7 E5:4 Eb5:4 D5:5 F5:3 E5:4", STARS, STILL),
    },
    looksUp: {
      group: "violin",
      level: 0.95,
      breaths: [6],
      notes: [
        ...sing(7, "D5:2 A5:4 G5:1.5 E5:3", LOOKS, {
          ...FAR,
          all: { trembles: 0.7, slides: 0.3 },
        }),
        ...sing(19, "E5:1.5 C6:3.5 A5:1.5 G5:3.5", LOOKS, {
          ...FAR,
          all: { trembles: 0.7, slides: 0.3 },
        }),
        ...sing(31, "G5:2 D5:1 Eb6:4.5 D6:1.5 C6:1 A5:2.5 E5:5", LOOKS, {
          ...FAR,
          all: { trembles: 0.9, slides: 0.34 },
        }),
      ],
    },
    /** The long way down. */
    slate: {
      group: "celli",
      level: 1,
      notes: sing(
        2,
        "G2:7 C2:8 D2:7 C2:8 Eb2:6 F2:6 G2:9",
        [
          [0, 0.1],
          [20, 0.24],
          [36, 0.42],
          [44, 0.24],
          [54, 0.04],
        ],
        { starts: { bites: 2 }, ends: { lifts: 2 }, swell: 0.35 },
      ),
    },
  },
  deep: [
    [2, "G1", 7, [0.03, 0.16, 0.12]],
    [9, "C2", 8, [0.12, 0.2, 0.14]],
    [17, "D1", 7, [0.12, 0.22, 0.16]],
    [24, "C2", 8, [0.16, 0.26, 0.2]],
    [32, "Eb1", 6, [0.2, 0.4, 0.32]],
    [38, "F1", 6, [0.3, 0.32, 0.2]],
    [44, "G1", 9, [0.18, 0.16, 0.02]],
  ],
  ground: [
    [0, "G2"],
    [9, "C2"],
    [17, "D2"],
    [24, "C2"],
    [32, "Eb2"],
    [38, "F2"],
    [44, "G2"],
  ],
}
