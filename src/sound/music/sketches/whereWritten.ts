import type { Music, Written } from "../written"
import { beatsOf, moved, sing, type Way } from "./pen"

/*
 * Where It Is Written. Somebody writes, close by: small quick strokes, each with a bow of
 * its own, and then a pause to dip the pen. At first it is one word. Each line begins with that, and
 * is longer. Far below it many hold slow chords, as if what is written down were true from now
 * on. A second pen copies it. Last it signs, slowly, and sets a dot.
 */
const PENS: Way = [
  [0, 0.3],
  [20, 0.38],
  [39, 0.5],
  [47, 0.72],
  [51, 0.5],
  [63, 0.16],
]
const CHORDS: Way = [
  [0, 0.05],
  [6, 0.16],
  [24, 0.24],
  [47, 0.5],
  [55, 0.26],
  [64, 0.03],
]

/** One word, what follows it, and how the line ends. */
const WORD = "D5:0.25 Eb5:0.25 D5:0.25 C5:0.25 D5:0.5 -:0.5"
const MORE = "Bb4:0.25 C5:0.25 D5:0.5 -:0.25"
const ENDS = "G5:0.5 F5:0.25 Eb5:0.25 D5:0.25 C5:0.25 D5:0.5"
const LINE = `${WORD} ${MORE} ${ENDS}`
/** The same with the C# of a strict hand. */
const STRICT =
  "D5:0.25 E5:0.25 D5:0.25 C#5:0.25 D5:0.5 -:0.5 A4:0.25 C#5:0.25 D5:0.5 -:0.25 F5:0.5 E5:0.25 D5:0.25 C#5:0.25 D5:0.25 A4:0.5"
/** Now the pen isn't lifted any more. */
const ON_AND_ON =
  "D5 Eb5 D5 C5 D5 F#5 G5 F#5 D5 Eb5 C5 D5 A4 Bb4 C5 D5 Eb5 D5 F#5 G5 A5 G5 F#5 G5 A5 Bb5 A5 G5 A5 F#5 G5 D5"
    .split(" ")
    .map((note) => `${note}:0.25`)
    .join(" ")
const COPIES =
  "F#4:0.5 G4:0.25 F#4:0.25 D4:0.5 C4:0.25 D4:0.25 A3:0.5 Bb3:0.25 C4:0.25 D4:0.5 Eb4:0.25 D4:0.25 F#4:0.5 G4:0.25 F#4:0.25 D4:0.5 Eb4:0.25 C4:0.25 D4:0.5 C4:0.25 A3:0.25"
const OCTAVE = 7
/** So much of a stroke is heard, and the rest is the way to the next. */
const HELD = 0.56

/** Each stroke by itself, and the first of a word the heaviest. */
const writes = (from: number, text: string): Written[] => {
  let after = -1
  return sing(from, text, PENS, { swell: 0 }).map(
    ([beat, note, beats, loud]) => {
      const isFirst = beat > after
      after = beat + beats
      const now = loud[0] * (isFirst ? 1.3 : beats > 0.25 ? 1.1 : 0.85)
      return [
        beat,
        note,
        beats * HELD,
        [now, now * 0.8, now * 0.3],
        { bites: 0.03, lifts: 0.05, trembles: 0 },
      ]
    },
  )
}
const NAME = "D5:1 G5:2 F#5:0.5 G5:0.5 C#5:2 D5:3.4"
const SIGNS = 51
const DOT = SIGNS + beatsOf(NAME) + 0.9

const CHOIR = {
  starts: { bites: 1.6 },
  ends: { lifts: 1.8 },
  all: { trembles: 0.5 },
  swell: 0.24,
} as const

export const whereWritten: Music = {
  pace: 60,
  far: 0.28,
  lines: {
    pen: {
      group: "violin",
      level: 1.15,
      notes: [
        ...writes(1, WORD),
        ...writes(3.5, `${WORD} ${MORE}`),
        ...writes(8, LINE),
        ...writes(16, STRICT),
        ...writes(24, moved(LINE, 2)),
        ...writes(32, moved(LINE, 3)),
        ...writes(39, ON_AND_ON),
        ...sing(SIGNS, NAME, PENS, {
          starts: { bites: 0.2 },
          ends: { lifts: 0.4 },
          all: { trembles: 0.4 },
        }),
        // And a dot.
        [DOT, "G4", 0.14, [0.45, 0.3], { bites: 0.03, lifts: 0.05 }],
      ],
    },
    /** It looks over the shoulder of the first, and is always a little behind. */
    otherPen: {
      group: "viola",
      level: 0.95,
      notes: [
        ...writes(26.5, LINE.replaceAll("5:", "4:").replaceAll("Bb4", "Bb3")),
        ...writes(34, moved(WORD, 3 - OCTAVE)),
        ...writes(36, moved(ENDS, 3 - OCTAVE)),
        ...writes(39, COPIES),
      ],
    },
    bass: {
      group: "celli",
      level: 0.62,
      notes: sing(
        5,
        "G2:3 Eb2:8 D2:8 Bb2:8 C2:7 D2:8 Eb2:4 G2:12",
        CHORDS,
        CHOIR,
      ),
    },
    choirLow: {
      group: "celli",
      level: 0.46,
      notes: sing(
        5.3,
        "D3:2.7 Bb2:8 C#3:4 D3:4 F3:8 Eb3:7 D3:4 C3:4 Bb2:4 D3:12",
        CHORDS,
        CHOIR,
      ),
    },
    choirHigh: {
      group: "violas",
      level: 0.42,
      notes: sing(
        8,
        "G3:8 G3:4 F3:4 Bb3:8 G3:7 A3:4 F#3:4 G3:4 Bb3:11.5",
        CHORDS,
        CHOIR,
      ),
    },
    choirTop: {
      group: "violas",
      level: 0.38,
      notes: sing(24, "D4:8 C4:3.5 Eb4:3.5 D4:8 Bb3:4 D4:11", CHORDS, CHOIR),
    },
  },
  deep: [
    [16, "D1", 8, [0.03, 0.09, 0.07]],
    [24, "Bb1", 8, [0.06, 0.1, 0.08]],
    [32, "C2", 7, [0.08, 0.13, 0.11]],
    [39, "D1", 8, [0.12, 0.21, 0.21]],
    [47, "Eb1", 4, [0.21, 0.22, 0.17]],
    [51, "G1", 11, [0.14, 0.11, 0.01]],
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
