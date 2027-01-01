import { along, perBar, voice } from "../harmony"
import { sing, strokes, type Way } from "../pen"
import { legsIn } from "./legs"
import type { Music, Written } from "../written"

/*
 * For a lord. One note is there from the first moment, and doesn't let go: a D, bowed again
 * and again. All else moves around it, and makes something else of it each time. In
 * each part of the fight its bows are faster, and only in the last one it moves at last.
 * Once it is won, it stops. If the hero falls, it is all that is left.
 */
const BAR = 4
const bar = (nth: number) => nth * BAR
const SECOND = 24
const THIRD = 48
const WIN = 72
const FALL = 75

const CHORDS = [
  "Gm Gm Bb Bb Eb Eb Gm Gm",
  "Cm Cm F F Bb Bb Gm Gm",
  "Eb Eb Cm Cm Gm Gm D D",
  "Gm Gm F F Bb Bb Eb Eb",
  "Cm Cm Gm Gm Eb Eb D D",
  "Gm Gm Eb Eb F F D D",
  "Gm Gm Cm Bb Eb Eb D D",
  "Gm Bb F F Eb Eb Cm D",
  "Gm Gm Eb Eb Cm Cm D D",
].join(" ")
const CHORD_BARS = perBar(0, BAR, CHORDS)
const LOW = CHORD_BARS.map(
  ([beat, chord]) => [beat, `${chord.replace("m", "")}2`] as const,
)
/** Where the note goes in the last part. It always comes back. */
const MOVES = "D D Eb F G G F# F# D D C C Bb Bb C D D D D D Eb Eb D D"

const NAIL: Way = [
  [0, 0.12],
  [bar(3), 0.22],
  [bar(SECOND) - 0.1, 0.3],
  [bar(SECOND), 0.32],
  [bar(THIRD) - 0.1, 0.48],
  [bar(THIRD), 0.5],
  [bar(THIRD + 6), 0.84],
  [bar(THIRD + 9), 0.6],
  [bar(WIN), 0.66],
]
const SONG: Way = [
  [0, 0.24],
  [bar(12), 0.34],
  [bar(SECOND) - 0.1, 0.34],
  [bar(SECOND), 0.34],
  [bar(THIRD) - 0.1, 0.52],
  [bar(THIRD), 0.56],
  [bar(THIRD + 5), 1],
  [bar(THIRD + 8), 0.72],
  [bar(WIN), 0.72],
]
const part = (way: Way, much: number): Way =>
  way.map(([at, loud]) => [at, loud * much])

const THIRD_OF_A_BEAT = 1 / 3
const WEIGHTS: Readonly<Record<number, readonly number[]>> = {
  1: [1.1, 0.9],
  0.5: [1.15, 0.8, 0.95, 0.8],
  [THIRD_OF_A_BEAT]: [1.2, 0.75, 0.8],
  0.25: [1.2, 0.72, 0.85, 0.72],
}
/** Each time it is a little shorter, until it is a shiver. */
const nail = (from: number, to: number, every: number, note = "D4") =>
  strokes({
    from: bar(from),
    to: bar(to),
    every,
    tones: [[bar(from), note]],
    way: NAIL,
    weights: WEIGHTS[every],
  })
const shivers = (octave: number, much = 1) =>
  strokes({
    from: bar(THIRD),
    to: bar(WIN),
    every: 0.25,
    tones: perBar(bar(THIRD), BAR, MOVES).map(
      ([beat, note]) => [beat, `${note}${octave}`] as const,
    ),
    weights: WEIGHTS[0.25],
    way: part(NAIL, much),
  })

/** In two bars it reaches up, holds on, and sinks back. */
const reaches = (...lines: readonly string[]) =>
  lines
    .join(", ")
    .split(", ")
    .map((four) => {
      const [low, high, sinks, rests] = four.split(" ")
      return `${low}:1 ${high}:3 ${sinks}:1 ${rests}:2.5 -:0.5`
    })
    .join(" ")
const DEPTH = reaches(
  "Bb2 G3 F3 D3, D3 F3 Eb3 Bb2, Eb3 Bb3 A3 G3, D3 Bb3 A3 G3",
  "G2 Eb3 D3 C3, A2 C4 Bb3 A3, F3 D4 C4 Bb3, D3 Bb3 A3 G3",
  "G3 Eb4 D4 Bb3, G3 C4 Bb3 G3, D3 G3 A3 Bb3, A2 F#3 G3 D3",
)
const HEIGHT = reaches(
  "Bb3 G4 F4 D4, C4 A4 G4 F4, D4 Bb4 A4 F4, D4 C5 Bb4 G4",
  "G4 Eb5 D5 C5, D4 Bb4 A4 G4, Bb4 G5 F5 Eb5, A4 F#5 G5 D5",
  "D5 Bb5 A5 G5, Bb4 G5 F5 Eb5, C5 A5 G5 F5, D5 A5 G5 F#5",
)
const CREST =
  "Bb4:1 G5:4 F5:1 D5:2 C5:1 A5:2 G5:1 D5:1 Bb5:2 A5:1 Eb5:1 C6:4 Bb5:3 A5:4 G5:1 F#5:2.5 -:0.5"
const AFTER = reaches(
  "D5 Bb5 A5 F5, C5 A5 G5 F5, Bb4 G5 F5 Eb5, G4 Eb5 D5 A4",
  "Bb4 G5 A5 Bb5, G5 C6 Bb5 G5, Eb5 C6 Bb5 G5, D5 A5 G5 F#5",
)
const song: Written[] = [
  ...sing(bar(SECOND), HEIGHT, SONG, {
    starts: { bites: 0.25 },
    ends: { lifts: 0.5 },
  }),
  ...sing(bar(THIRD), `${CREST} ${AFTER}`, SONG, {
    starts: { bites: 0.14 },
    ends: { lifts: 0.5 },
    all: { trembles: 1.15 },
  }),
]

const held = (
  tones: readonly (readonly [beat: number, note: string])[],
): string => tones.map(([, note]) => `${note}:${BAR}`).join(" ")
const ENDS: Way = [
  [bar(WIN), 0.56],
  [bar(WIN + 2), 0.28],
  [bar(FALL) - 1, 0.05],
]
const RESTS = { starts: { bites: 0.16 }, ends: { lifts: 1.7 } } as const
/** It gets slower, and softer, and then it isn't there. */
const ALONE: readonly Written[] = (
  [
    [0, 0.36],
    [1, 0.3],
    [2.25, 0.24],
    [3.75, 0.17],
    [5.5, 0.11],
  ] as const
).map(([after, loud]) => [
  bar(FALL) + after,
  "D4",
  0.8,
  [loud, loud * 0.8, loud * 0.3],
  { bites: 0.06, lifts: 0.3, trembles: 0.2 },
])

export const oneNote: Music = {
  pace: 62,
  far: 0.3,
  lines: {
    /** One player has it all the time: three would never be so stubborn. */
    nail: {
      group: "viola",
      level: 1.5,
      notes: [
        ...nail(0, 4, 1),
        ...nail(4, SECOND, 0.5),
        ...nail(SECOND, THIRD, THIRD_OF_A_BEAT),
        ...shivers(4),
        ...ALONE,
      ],
    },
    nailAbove: {
      group: "violin",
      level: 1,
      notes: [...nail(SECOND + 8, THIRD, THIRD_OF_A_BEAT, "D5"), ...shivers(5)],
    },
    nailOfAll: {
      group: "violas",
      level: 0.6,
      notes: [
        ...nail(SECOND + 4, THIRD, THIRD_OF_A_BEAT),
        ...shivers(4),
        ...sing(bar(WIN), "C4:1 B3:9.5", ENDS, RESTS),
      ],
    },
    /** It reaches up out of the depth, and sinks back. */
    cello: {
      group: "cello",
      level: 0.95,
      notes: sing(0, DEPTH, SONG, {
        starts: { bites: 0.3 },
        ends: { lifts: 0.5 },
      }),
    },
    song: {
      group: "violins",
      level: 0.66,
      notes: [...song, ...sing(bar(WIN), "A4:1 G4:9.5", ENDS, RESTS)],
    },
    seconds: {
      group: "violins",
      level: 0.42,
      notes: along(
        song.filter(([beat]) => beat >= bar(SECOND + 16)),
        CHORD_BARS,
      ),
    },
    /** They change what the note is, without touching it. */
    floor: {
      group: "celli",
      level: 0.55,
      notes: [
        ...sing(0, held(LOW), part(SONG, 0.75), {
          starts: { bites: 0.5 },
          all: { bites: 0.5 },
          swell: 0.2,
        }),
        ...sing(bar(WIN), "D3:1 G2:9.5", ENDS, RESTS),
      ],
    },
    middle: {
      group: "celli",
      level: 0.42,
      notes: sing(
        bar(8),
        held(voice(CHORD_BARS, "Bb3").slice(8)),
        part(SONG, 0.7),
        { starts: { bites: 0.8 } },
      ),
    },
    lowBows: {
      group: "celli",
      level: 1,
      notes: strokes({
        from: bar(SECOND + 8),
        to: bar(WIN),
        every: 0.5,
        tones: LOW,
        weights: [1.2, 0.74, 0.95, 0.74],
        way: [
          [bar(SECOND + 8), 0.08],
          [bar(THIRD) - 0.1, 0.34],
          [bar(THIRD), 0.44],
          [bar(THIRD + 6), 0.78],
          [bar(THIRD + 9), 0.56],
          [bar(WIN), 0.64],
        ],
      }),
    },
  },
  deep: [
    [bar(4), "Eb1", 8, [0.03, 0.12, 0.08]],
    [bar(12), "Bb1", 8, [0.04, 0.14, 0.1]],
    [bar(16), "Eb1", 8, [0.06, 0.16, 0.1]],
    [bar(SECOND), "G1", 8, [0.1, 0.18, 0.14]],
    [bar(SECOND + 8), "C2", 8, [0.1, 0.2, 0.16]],
    [bar(SECOND + 12), "Eb1", 8, [0.14, 0.26, 0.2]],
    [bar(SECOND + 16), "G1", 8, [0.16, 0.26, 0.2]],
    [bar(SECOND + 20), "F1", 8, [0.16, 0.28, 0.22]],
    [bar(THIRD), "G1", 8, [0.24, 0.34, 0.34]],
    [bar(THIRD + 2), "C2", 4, [0.34, 0.44, 0.42]],
    [bar(THIRD + 3), "Bb1", 4, [0.42, 0.5, 0.48]],
    [bar(THIRD + 4), "Eb1", 8, [0.5, 0.66, 0.62]],
    [bar(THIRD + 6), "D1", 8, [0.6, 0.62, 0.4]],
    [bar(THIRD + 12), "Eb1", 8, [0.26, 0.4, 0.3]],
    [bar(THIRD + 18), "Eb1", 8, [0.28, 0.42, 0.32]],
    [bar(WIN) + 1, "G1", 9, [0.3, 0.22, 0.03]],
    [bar(FALL), "G1", 6, [0.2, 0.14, 0.02]],
  ],
  ground: [...LOW, [bar(WIN), "G2"]],
}

const { leg, inThrees } = legsIn(BAR)
export const oneNoteWays = {
  bar: BAR,
  ways: [
    { legs: inThrees(0, 1.75), again: 1 },
    { legs: inThrees(SECOND, 2.1), again: 0 },
    { legs: inThrees(THIRD, 1.25), again: 1 },
  ],
  ends: { win: leg(WIN, 3, 1.4), fall: leg(FALL, 2, 1.8) },
  swaps: { cello: { group: "violin", times: 2 } },
} as const
