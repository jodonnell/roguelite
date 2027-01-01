import type { Music, Written } from "../written"
import { beatsOf, sing, type Way } from "./pen"

/*
 * Where It Is Written. Somebody writes: small quick strokes of a bow, line after line,
 * close by, and a pause to dip the pen. Below them, many hold slow chords, as if what is written down
 * were true from now on. Then a second pen joins in. Last it signs, slowly, and sets a dot.
 */
const PENS: Way = [
  [0, 0.2],
  [20, 0.28],
  [44, 0.5],
  [50, 0.44],
  [53, 0.4],
  [63, 0.14],
]
const CHORDS: Way = [
  [0, 0.05],
  [6, 0.16],
  [24, 0.24],
  [47, 0.5],
  [55, 0.26],
  [64, 0.03],
]

/** So many of these letters hang together. */
const LETTERS = [3, 2, 4, 2, 3]
const TINY = 0.25
/** One line of writing. Some letters are bound, and then the pen is lifted. */
const line = (from: number, letters: string): Written[] => {
  const starts = new Set<number>()
  for (let at = 0, i = 0; at < 99; at += LETTERS[i++ % LETTERS.length]) {
    starts.add(at)
  }
  const words = letters
    .split(" ")
    .map((note) => `${note}:${TINY}`)
    .join(" ")
  return sing(from, words, PENS, { swell: 0 }).map(
    ([beat, note, beats, loud], i) => [
      beat,
      note,
      beats,
      loud.map((one) => one * (starts.has(i) ? 1.2 : 0.82)),
      { isBound: !starts.has(i), bites: 0.03, lifts: 0.05, trembles: 0 },
    ],
  )
}
const signs = sing(51, "D4:1 G4:2 F#4:0.5 G4:0.5 C#4:2 D4:3", PENS, {
  starts: { bites: 0.2 },
  ends: { lifts: 0.4 },
  all: { trembles: 0.4 },
})
const DOT = 51 + beatsOf("D4:1 G4:2 F#4:0.5 G4:0.5 C#4:2 D4:3") + 1

const CHOIR = {
  starts: { bites: 1.6 },
  ends: { lifts: 1.8 },
  all: { trembles: 0.5 },
  swell: 0.24,
} as const

export const whereWritten: Music = {
  pace: 60,
  far: 0.42,
  lines: {
    pen: {
      group: "viola",
      level: 0.95,
      notes: [
        ...line(3, "D4 Eb4 D4 C4 D4 Bb3 C4 A3 Bb3"),
        ...line(7, "D4 Eb4 D4 F4 Eb4 C4 D4 Bb3 C4 D4 Bb3 A3 G3"),
        ...line(12.5, "Bb3 C4 D4 C4 Eb4 D4 F4 Eb4 D4 C4 D4"),
        ...line(17, "C#4 D4 E4 D4 C#4 A3 C#4 D4 E4 F4 E4 D4 C#4 D4 A3 C#4 D4"),
        ...line(23.5, "D4 F4 Eb4 D4 C4 D4 Bb3 C4 D4"),
        ...line(
          27,
          "F4 Eb4 D4 F4 G4 F4 D4 Eb4 C4 D4 Bb3 C4 D4 F4 D4 C4 Bb3 A3",
        ),
        ...line(
          32.5,
          "G3 C4 Eb4 D4 C4 D4 Eb4 F4 G4 Eb4 F4 D4 Eb4 C4 D4 Bb3 C4 D4 Eb4 D4 C4 G3",
        ),
        ...line(
          39,
          "A3 C4 D4 Eb4 D4 C4 D4 F#4 G4 F#4 D4 Eb4 C4 D4 A3 Bb3 C4 D4 C4 D4 Eb4 D4 C4 D4 F#4 G4 A4 F#4 G4 D4 Eb4 C4 D4 A3",
        ),
        ...signs,
        // And a dot.
        [DOT, "G3", 0.16, [0.4, 0.3], { bites: 0.03, lifts: 0.05 }],
      ],
    },
    otherPen: {
      group: "violin",
      level: 0.62,
      notes: [
        ...line(30, "D5 Eb5 D5 C5 D5 Bb4 C5"),
        ...line(34, "G4 Ab4 G4 F4 G4 Eb5 D5 C5 D5 Bb4 C5 G4 Ab4 G4"),
        ...line(
          40,
          "D5 C5 D5 Eb5 C5 D5 A4 Bb4 C5 A4 Bb4 F#4 G4 A4 Bb4 C5 D5 Eb5 D5 F#5 G5 Eb5 F#5 D5 Eb5 C5 D5 A4",
        ),
      ],
    },
    bass: {
      group: "celli",
      level: 0.9,
      notes: sing(
        0.5,
        "G2:7.5 Eb2:8 D2:8 Bb2:8 C2:7 D2:8 Eb2:4 G2:12",
        CHORDS,
        CHOIR,
      ),
    },
    choirLow: {
      group: "celli",
      level: 0.7,
      notes: sing(
        1,
        "D3:7 Bb2:8 C#3:4 D3:4 F3:8 Eb3:7 D3:4 C3:4 Bb2:4 D3:12",
        CHORDS,
        CHOIR,
      ),
    },
    choirHigh: {
      group: "violas",
      level: 0.66,
      notes: sing(
        8,
        "G3:8 G3:4 F3:4 Bb3:8 G3:7 A3:4 F#3:4 G3:4 Bb3:11.5",
        CHORDS,
        CHOIR,
      ),
    },
    choirTop: {
      group: "violas",
      level: 0.6,
      notes: sing(24, "D4:8 C4:3.5 Eb4:3.5 D4:8 Bb3:4 D4:11", CHORDS, CHOIR),
    },
  },
  deep: [
    [16, "D1", 8, [0.05, 0.16, 0.12]],
    [24, "Bb1", 8, [0.1, 0.18, 0.14]],
    [32, "C2", 7, [0.14, 0.24, 0.2]],
    [39, "D1", 8, [0.22, 0.38, 0.38]],
    [47, "Eb1", 4, [0.38, 0.4, 0.3]],
    [51, "G1", 11, [0.26, 0.2, 0.02]],
  ],
  ground: [
    [0, "G2"],
    [8, "Eb2"],
    [16, "D2"],
    [24, "Bb2"],
    [32, "C2"],
    [39, "D2"],
    [47, "Eb2"],
    [51, "G2"],
  ],
}
