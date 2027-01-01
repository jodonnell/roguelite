import { below, perBar } from "../harmony"
import { sing, type Way } from "../pen"
import { type Music, slid, type Written } from "../written"

/*
 * Under the Roof. Somebody rocks a cradle, three beats there and two beats back, and
 * doesn't stop. It is warm and low on the strings, but nobody says what is in the cradle: the
 * two who rock it rub against each other. Now and then the wind goes through the washing.
 */
const BAR = 5
const bar = (nth: number) => nth * BAR
const CHORDS = [
  "Gm Gm Cm Cm Eb Eb Gm D",
  "Gm Cm F Bb Eb Cm D Gm",
  "Eb Gm Cm F Bb D Gm Gm",
  "Cm Gm Eb F Gm Cm Eb D",
  "Gm Cm Eb Bb Cm D Gm Gm",
].join(" ")
const CHORD_BARS = perBar(0, BAR, CHORDS)
const BARS = CHORD_BARS.length

const ROCKS: Way = [
  [0, 0.04],
  [bar(2), 0.18],
  [bar(16), 0.24],
  [bar(24), 0.3],
  [bar(30), 0.5],
  [bar(33), 0.28],
  [bar(38), 0.12],
  [bar(40), 0.02],
]
const SONG: Way = [
  [0, 0.16],
  [bar(8), 0.2],
  [bar(20), 0.3],
  [bar(24), 0.36],
  [bar(29.5), 0.78],
  [bar(32), 0.44],
  [bar(36), 0.2],
  [bar(40), 0.06],
]
/** By one step to the side, and back again. The ones on top lean, and the others give. */
const NEXT: Readonly<Record<string, readonly [high: string, low: string]>> = {
  Gm: ["C4", "A3"],
  Cm: ["D4", "Bb3"],
  Eb: ["F4", "A3"],
  F: ["D4", "Bb3"],
  Bb: ["Eb4", "C4"],
  D: ["Eb4", "G3"],
}
const rocking = (nth: 0 | 1, top: string) =>
  CHORD_BARS.map(([, chord], i) => {
    const rests = below(chord, top)
    const leans = NEXT[chord][nth]
    // Every few bars it stays there for longer, as if the hand had forgotten it.
    const isSlow = i % 7 === 5
    return isSlow ? `${rests}:4 ${leans}:1` : `${rests}:3 ${leans}:2`
  }).join(" ")
const SLEEPY = { starts: { bites: 1.2 }, ends: { lifts: 1.8 } } as const

const WARM = {
  starts: { bites: 0.6 },
  ends: { lifts: 1.1 },
  all: { trembles: 1.1 },
} as const
const tells = (first: number, text: string): Written[] =>
  sing(bar(first), text, SONG, WARM)
/** It comes up under the sheets, hangs there, and lets them fall. */
const blows = (
  first: number,
  [low, high, rests]: readonly [string, string, string],
  loud: number,
): Written[] => [
  [bar(first), low, 3, [0.01, loud * 0.6, loud], { bites: 2.2 }],
  [bar(first) + 3, high, 5, [loud, loud * 1.1, loud * 0.6], slid(2.8)],
  [bar(first) + 8, rests, 6, [loud * 0.6, 0.02], slid(3.2, { lifts: 1.6 })],
]

export const underRoof: Music = {
  pace: 52,
  far: 0.5,
  lines: {
    cradleHigh: {
      group: "violas",
      level: 0.8,
      notes: sing(0, rocking(0, "Eb4"), ROCKS, { ...SLEEPY, swell: 0.34 }),
    },
    cradleLow: {
      group: "violas",
      level: 0.72,
      notes: sing(0, rocking(1, "Bb3"), ROCKS, { ...SLEEPY, swell: 0.34 }),
    },
    song: {
      group: "violin",
      level: 1.1,
      breaths: [bar(7), bar(24) - 0.6],
      notes: [
        ...tells(3, "G3:3 C4:2 Bb3:7"),
        ...tells(
          8,
          "Bb3:3 D4:2 Eb4:5 C4:3 A3:2 D4:4 -:1 G4:3 F4:2 Eb4:5 D4:3 A3:2 Bb3:4",
        ),
        ...tells(
          24,
          "Eb4:3 G4:2 Bb4:5 G4:3 Bb4:2 A4:3 C5:2 D5:5 Eb5:6 D5:2 Bb4:2 A4:5",
        ),
        ...tells(33, "G4:3 Eb4:2 D4:3 Bb3:2 C4:5"),
      ],
    },
    answer: {
      group: "cello",
      level: 0.95,
      breaths: [bar(16) - 0.6],
      notes: [
        ...tells(
          16,
          "G3:5 Bb3:3 A3:2 G3:3 Eb3:2 C3:4 -:1 D3:3 F3:2 A3:5 G3:3 D3:2 Bb2:4",
        ),
        ...tells(28.4, "G3:3 C4:4 Eb4:1 D4:3 C4:2 A3:4"),
        ...tells(35, "D3:3 F#3:2 G3:12"),
      ],
    },
    wind: {
      group: "violins",
      level: 0.6,
      notes: [
        ...blows(5, ["G4", "D5", "A4"], 0.15),
        ...blows(13, ["A4", "Eb5", "Bb4"], 0.18),
        ...blows(21, ["A4", "Eb5", "G4"], 0.2),
        ...blows(28, ["Bb4", "G5", "D5"], 0.36),
        ...blows(36, ["G4", "D5", "G4"], 0.1),
      ],
    },
    floor: {
      group: "celli",
      level: 0.85,
      notes: sing(
        bar(2),
        CHORD_BARS.slice(2)
          .map(([, chord]) => `${chord.replace("m", "")}2:${BAR}`)
          .join(" "),
        ROCKS,
        { ...SLEEPY, swell: 0.3 },
      ),
    },
  },
  deep: [
    [bar(4), "Eb1", 10, [0.02, 0.1, 0.06]],
    [bar(9), "C2", 5, [0.03, 0.12, 0.06]],
    [bar(12), "Eb1", 5, [0.04, 0.13, 0.08]],
    [bar(16), "Eb1", 5, [0.04, 0.14, 0.08]],
    [bar(20), "Bb1", 5, [0.05, 0.14, 0.08]],
    [bar(26), "Eb1", 5, [0.1, 0.18, 0.16]],
    [bar(27), "F1", 5, [0.16, 0.22, 0.2]],
    [bar(28), "G1", 5, [0.2, 0.28, 0.26]],
    [bar(29), "C2", 5, [0.26, 0.34, 0.3]],
    [bar(30), "Eb1", 5, [0.3, 0.34, 0.24]],
    [bar(31), "D1", 5, [0.22, 0.2, 0.06]],
    [bar(38), "G1", 9, [0.06, 0.08, 0.02]],
  ],
  ground: CHORD_BARS.slice(0, BARS).map(
    ([beat, chord]) => [beat, `${chord.replace("m", "")}2`] as const,
  ),
}
