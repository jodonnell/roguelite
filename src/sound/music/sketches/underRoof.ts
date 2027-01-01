import { slid, type Music } from "../written"
import { sing, type Way } from "./pen"

/*
 * Under the Roof. Somebody rocks a cradle, three beats there and two beats back, and
 * doesn't stop. It is warm and in the middle, low on the strings. Twice the wind goes
 * through the washing.
 */
const ROCKS: Way = [
  [0, 0.03],
  [5, 0.19],
  [25, 0.24],
  [42, 0.34],
  [50, 0.24],
  [60, 0.03],
]
const SONG: Way = [
  [0, 0.16],
  [22, 0.28],
  [30, 0.28],
  [42, 0.5],
  [50, 0.3],
  [60, 0.06],
]
const SLEEPY = { starts: { bites: 1.2 }, ends: { lifts: 1.6 } } as const
/** There and back. */
const rocking = (bars: string) =>
  bars
    .split(" ")
    .map((note, i) => `${note}:${i % 2 ? 2 : 3}`)
    .join(" ")

export const underRoof: Music = {
  pace: 55,
  far: 0.5,
  lines: {
    cradleHigh: {
      group: "violas",
      level: 0.8,
      notes: sing(
        0,
        rocking(
          "D4 C4 D4 Bb3 Eb4 D4 D4 C4 Eb4 C4 D4 C4 D4 Bb3 F4 D4 Eb4 D4 C4 Eb4 D4 C4 D4 D4",
        ),
        ROCKS,
        { ...SLEEPY, swell: 0.34 },
      ),
    },
    cradleLow: {
      group: "violas",
      level: 0.72,
      notes: sing(
        0,
        rocking(
          "G3 Bb3 F3 G3 G3 Bb3 F3 G3 A3 G3 F3 A3 G3 Bb3 Bb3 F3 G3 Bb3 A3 G3 F3 G3 F3 F3",
        ),
        ROCKS,
        { ...SLEEPY, swell: 0.34 },
      ),
    },
    song: {
      group: "violin",
      level: 1.15,
      breaths: [4.6, 29.6],
      notes: [
        ...sing(5, "Bb3:3 F4:5 Eb4:2 D4:3 G3:2", SONG, {
          starts: { bites: 0.6 },
          all: { trembles: 1.15 },
        }),
        ...sing(21, "C4:2 G4:3 F4:2 D4:1.5", SONG, {
          starts: { bites: 0.5 },
          all: { trembles: 1.15 },
        }),
        ...sing(
          30,
          "Bb3:3 F4:2 Bb4:5 A4:1 G4:3.5 F4:1.5 Eb4:4 C4:2 D4:6",
          SONG,
          { starts: { bites: 0.5 }, all: { trembles: 1.25 } },
        ),
      ],
    },
    answer: {
      group: "cello",
      level: 0.9,
      notes: [
        ...sing(18.5, "G3:2 Bb3:2 A3:1.5 G3:1.5 F3:3.5", SONG, {
          starts: { bites: 0.8 },
        }),
        ...sing(40, "G3:3 Bb3:2 C4:3 A3:2 Bb3:4 F3:5", SONG, {
          starts: { bites: 0.8 },
          ends: { lifts: 1.6 },
        }),
      ],
    },
    /** It lifts the sheets and lets them fall. */
    wind: {
      group: "violins",
      level: 0.6,
      notes: [
        [15.5, "G4", 2.5, [0.01, 0.12, 0.2], { bites: 2 }],
        [18, "D5", 3.5, [0.2, 0.22, 0.14], slid(2.6)],
        [21.5, "A4", 4.5, [0.14, 0.09, 0.02], slid(2.8, { lifts: 1.4 })],
        [34, "Bb4", 2.5, [0.02, 0.16, 0.26], { bites: 2 }],
        [36.5, "F5", 4.5, [0.28, 0.36, 0.22], slid(2.6)],
        [41, "C5", 5, [0.22, 0.14, 0.02], slid(3, { lifts: 1.4 })],
      ],
    },
    floor: {
      group: "celli",
      level: 0.85,
      notes: sing(
        0.4,
        "Eb2:9.6 C2:5 Bb2:5 F2:5 Bb2:5 Eb2:5 D2:5 C2:5 F2:5 Bb2:9",
        ROCKS,
        { ...SLEEPY, swell: 0.3 },
      ),
    },
  },
  deep: [
    [5, "Eb1", 5, [0.02, 0.1, 0.06]],
    [25, "Bb1", 5, [0.04, 0.14, 0.08]],
    [30, "Eb1", 5, [0.08, 0.18, 0.14]],
    [40, "C2", 5, [0.14, 0.22, 0.16]],
    [45, "F1", 5, [0.14, 0.2, 0.12]],
    [50, "Bb1", 9, [0.12, 0.14, 0.02]],
  ],
  ground: [
    [0, "Eb2"],
    [10, "C2"],
    [15, "Bb2"],
    [20, "F2"],
    [25, "Bb2"],
    [30, "Eb2"],
    [35, "D2"],
    [40, "C2"],
    [45, "F2"],
    [50, "Bb2"],
  ],
}
