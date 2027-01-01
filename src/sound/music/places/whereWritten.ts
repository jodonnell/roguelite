import { type Chords, held, voice } from "../harmony"
import { moved, sing, type Way } from "../pen"
import type { Music, Written } from "../written"

/*
 * Where It Is Written. Somebody writes, close by: a few strokes that run and stop, and a
 * pause to dip the pen. They are never even, as no hand is. At first it is one word, and each line
 * begins with that and is longer. Far below it many hold slow chords, as if what is
 * written down were true from now on. A second pen copies it. Then it signs, slowly, and
 * sets a dot, and somebody reads the name.
 */
const PENS: Way = [
  [0, 0.28],
  [40, 0.36],
  [104, 0.46],
  [134, 0.82],
  [140, 0.5],
  [156, 0.2],
]
const CHORAL: Way = [
  [0, 0.05],
  [20, 0.18],
  [60, 0.26],
  [104, 0.36],
  [134, 0.72],
  [146, 0.3],
  [160, 0.24],
  [196, 0.03],
]

/** Words as a hand writes them. */
const WORD = "D5:0.25 Eb5:0.25 D5:0.5 C5:0.25 D5:0.75 -:1"
const LOOP = "Bb4:0.25 A4:0.25 Bb4:0.25 C5:0.75 -:0.5"
const MORE = "G4:0.5 Bb4:0.25 C5:0.25 D5:0.75 -:0.75"
const ENDS = "G5:0.75 F5:0.25 Eb5:0.25 D5:0.5 C5:0.25 D5:1 -:1"
/** A stroke through all of it. */
const CROSS = "G4:0.25 D5:1.25 -:1"
/** The C# and the E of a strict hand. */
const STRICT =
  "D5:0.25 E5:0.25 D5:0.5 C#5:0.25 D5:0.75 -:0.75 A4:0.25 C#5:0.25 E5:0.75 -:0.5 F5:0.75 E5:0.25 C#5:0.25 D5:0.25 A4:1"
/** Now there is no time to dip the pen. */
const HASTE =
  "D5:0.25 Eb5:0.25 D5:0.5 C5:0.25 D5:0.25 F#5:0.5 G5:0.25 F#5:0.25 D5:0.75 C5:0.25 A4:0.5 Bb4:0.25 C5:0.25 D5:0.5 Eb5:0.25 F#5:0.25 G5:0.5 A5:0.25 F#5:0.25 G5:0.75 D5:0.25"
const OCTAVE = 7
/** So much of a stroke is heard, and the rest is the way to the next. */
const HELD = 0.56
const LONG = 0.5

/** Short strokes stand alone. A long one is drawn. */
const writes = (from: number, ...texts: readonly string[]): Written[] => {
  let after = -1
  return sing(from, texts.join(" "), PENS, { swell: 0 }).map(
    ([beat, note, beats, loud]) => {
      const isFirst = beat > after
      after = beat + beats
      const isLong = beats > LONG
      const now = loud[0] * (isFirst ? 1.3 : isLong ? 1.05 : 0.85)
      return [
        beat,
        note,
        beats * (isLong ? 0.85 : HELD),
        [now, now * 0.8, now * 0.3],
        { bites: 0.035, lifts: 0.07, trembles: isLong ? 0.3 : 0 },
      ]
    },
  )
}
const SIGNS = 140
const NAME = "D5:1.5 G5:2.5 F#5:0.5 G5:0.5 C#5:3 D5:5"
const DOT = 154.4
const SIGNED = {
  starts: { bites: 0.2 },
  ends: { lifts: 0.5 },
  all: { trembles: 0.4 },
} as const

const CHORDS: Chords = [
  [14, "Gm"],
  [24, "Eb"],
  [34, "A7"],
  [39, "D5"],
  [46, "Gm"],
  [56, "Bb"],
  [66, "Cm"],
  [74, "A7"],
  [80, "D5"],
  [88, "Eb"],
  [98, "F"],
  [106, "Gm"],
  [114, "Cm"],
  [122, "Eb"],
  [130, "D"],
  [140, "Eb"],
  [146, "Gm"],
  [160, "Cm"],
  [168, "Eb"],
  [176, "D"],
  [184, "G"],
]
const ENDS_AT = 196
const GROUND = CHORDS.map(
  ([beat, chord]) => [beat, `${chord.replace(/[m57]$/, "")}2`] as const,
).map(([beat, note]) => [beat, note === "A2" ? "D2" : note] as const)
const CHOIR = {
  starts: { bites: 1.8 },
  ends: { lifts: 2.2 },
  all: { trembles: 0.5 },
  swell: 0.24,
} as const
const choir = (from: number, top: string): Written[] => {
  const tones = voice(CHORDS, top).filter(([beat]) => beat >= from)
  return sing(from, held(tones, ENDS_AT), CHORAL, CHOIR)
}

export const whereWritten: Music = {
  pace: 55,
  far: 0.3,
  lines: {
    pen: {
      group: "violin",
      level: 1.1,
      notes: [
        ...writes(1, WORD),
        ...writes(7, WORD, LOOP),
        ...writes(16, WORD, MORE, LOOP),
        ...writes(27, WORD, ENDS),
        ...writes(37, STRICT),
        ...writes(48, WORD, CROSS, LOOP),
        ...writes(58, moved(`${WORD} ${LOOP} ${ENDS}`, 2)),
        ...writes(69, WORD, moved(ENDS, 1)),
        ...writes(77, STRICT),
        ...writes(89, WORD, MORE, LOOP, ENDS),
        ...writes(104, moved(`${WORD} ${MORE}`, 2), CROSS),
        ...writes(115, moved(`${WORD} ${LOOP} ${ENDS}`, 3)),
        ...writes(125, moved(ENDS, 3)),
        ...writes(130, HASTE),
        ...sing(SIGNS, NAME, PENS, SIGNED),
        // And a dot.
        [DOT, "G4", 0.14, [0.45, 0.3], { bites: 0.03, lifts: 0.05 }],
      ],
    },
    /** It looks over the shoulder of the first, and is always a little behind. */
    otherPen: {
      group: "viola",
      level: 1,
      notes: [
        ...writes(51, moved(WORD, -OCTAVE)),
        ...writes(63.5, moved(`${WORD} ${LOOP}`, 2 - OCTAVE)),
        ...writes(74, moved(WORD, 1 - OCTAVE)),
        ...writes(93, moved(`${WORD} ${MORE}`, -OCTAVE)),
        ...writes(109.5, moved(`${WORD} ${LOOP}`, 2 - OCTAVE)),
        ...writes(118.5, moved(`${WORD} ${MORE} ${WORD}`, 3 - OCTAVE)),
        ...writes(131, moved(`${WORD} ${MORE}`, -OCTAVE)),
        // Somebody reads the name.
        ...sing(164, "D4:3 G4:5 F4:1.5 Eb4:1.5 D4:5 -:2 A3:3 B3:9", CHORAL, {
          ...SIGNED,
          starts: { bites: 0.8 },
          ends: { lifts: 2 },
        }),
      ],
    },
    bass: {
      group: "celli",
      level: 0.62,
      notes: sing(14, held(GROUND, ENDS_AT), CHORAL, CHOIR),
    },
    choirLow: { group: "celli", level: 0.46, notes: choir(24, "D3") },
    choirHigh: { group: "violas", level: 0.44, notes: choir(34, "A3") },
    choirTop: { group: "violas", level: 0.4, notes: choir(56, "Eb4") },
  },
  deep: [
    [24, "Eb1", 10, [0.02, 0.1, 0.06]],
    [46, "G1", 10, [0.03, 0.11, 0.07]],
    [66, "C2", 8, [0.04, 0.12, 0.08]],
    [88, "Eb1", 10, [0.05, 0.14, 0.1]],
    [114, "C2", 8, [0.1, 0.18, 0.16]],
    [122, "Eb1", 8, [0.16, 0.26, 0.24]],
    [130, "D1", 10, [0.24, 0.32, 0.2]],
    [146, "G1", 12, [0.12, 0.12, 0.04]],
    [184, "G1", 12, [0.05, 0.1, 0.02]],
  ],
  ground: [[0, "G2"], ...GROUND],
}
