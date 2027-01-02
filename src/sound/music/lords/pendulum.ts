import { held, perBar, voice } from "../harmony"
import { sing, strokes, type Way } from "../pen"
import type { Music } from "../written"
import { deepBelow, higher, legsIn, PART, perBarOf, rootsOf } from "./legs"

/*
 * For lords that are heavy. Something swings: a long push in the low strings and a short one,
 * and back, while the bass can't get away from its G and its D. The tune swings as well, down
 * and up, and further each time. Once it is won, it swings out over one note, and hangs still.
 */
const BAR = 6
const bar = (nth: number) => nth * BAR
const SECOND = PART
const THIRD = PART * 2
const WIN = PART * 3
const FALL = WIN + 3

/** Eight bars each: what they stand on, the tune, and who speaks against it. */
const SWINGS = {
  bass: "G2 F#2 G2 Eb2 C2 D2 Eb2 D2",
  chords: "Gm D Gm Eb Cm Gm Cm D",
  tune: [
    "D4:2 Bb3:1 G3:3 F#3:2 A3:1 C4:3 Bb3:2 D4:1 G4:3 F4:2 Eb4:1 Bb3:3",
    "C4:2 Eb4:1 G4:2 F4:1 D4:4 C4:1 Bb3:1 C4:2 Eb4:1 C4:2 Bb3:1 A3:2 Bb3:1 F#3:2 -:1",
  ].join(" "),
  against:
    "G3:3 Bb3:3 C4:3 A3:3 G3:3 Bb3:3 Bb3:3 G3:3 G3:3 Eb4:3 Bb3:3 G3:3 G3:3 Eb4:3 F#3:3 A3:2 -:1",
}
const WEIGHS = {
  bass: "Bb2 A2 Bb2 G2 Eb2 F2 G2 D2",
  chords: "Bb F Bb Gm Eb F Gm D",
  tune: [
    "F4:3 D4:2 Bb3:1 C4:4 D4:1 Eb4:1 F4:3 Bb4:2 A4:1 G4:4 D4:2",
    "Eb4:2 F4:1 G4:2 Bb4:1 A4:3 G4:2 F4:1 G4:2 D4:1 Bb3:2 G3:1 A3:3 F#3:2 -:1",
  ].join(" "),
  against:
    "Bb3:3 D4:3 F3:3 A3:3 D4:3 Bb3:3 Bb3:3 G3:3 G3:3 Bb3:3 C4:3 A3:3 Bb3:3 D4:3 C4:3 A3:2 -:1",
}
/** It swings higher than it ever did, and that is the crest. */
const RISES = {
  bass: "C2 D2 Eb2 F2 G2 Eb2 C2 D2",
  chords: "Cm Gm Eb F Gm Eb Cm D",
  tune: [
    "G4:2 Eb4:1 C4:3 Bb3:2 D4:1 G4:3 Bb4:2 G4:1 Eb4:2 G4:1 A4:2 Bb4:1 C5:3",
    "D5:4 C5:1 Bb4:1 Bb4:2 C5:1 Eb5:3 Eb5:1 D5:1 C5:1 G4:3 Bb4:1 A4:2 F#4:2 -:1",
  ].join(" "),
  against:
    "Eb4:3 G3:3 D4:3 Bb3:3 G3:3 Bb3:3 C4:3 F3:3 Bb3:3 D4:3 G3:3 Bb3:3 G3:3 Eb4:3 D4:3 C4:2 -:1",
}

const FIRST_PART = [SWINGS, WEIGHS, SWINGS]
const SECOND_PART = [WEIGHS, SWINGS, WEIGHS]
const THIRD_PART = [RISES, SWINGS, WEIGHS]
const ALL = [...FIRST_PART, ...SECOND_PART, ...THIRD_PART]
const BASS = perBarOf(BAR, ALL.map(({ bass }) => bass).join(" "))
const CHORDS = perBar(0, BAR, ALL.map(({ chords }) => chords).join(" "))
const tuneOf = (part: typeof ALL) => part.map(({ tune }) => tune).join(" ")
const againstOf = (part: typeof ALL) =>
  part.map(({ against }) => against).join(" ")

const LOW: Way = [
  [0, 0.4],
  [bar(SECOND) - 0.1, 0.48],
  [bar(SECOND), 0.5],
  [bar(THIRD) - 0.1, 0.62],
  [bar(THIRD), 0.68],
  [bar(THIRD + 5.5), 0.94],
  [bar(THIRD + 9), 0.72],
  [bar(WIN), 0.76],
]
const SONG: Way = [
  [0, 0.34],
  [bar(4), 0.42],
  [bar(SECOND) - 0.1, 0.44],
  [bar(SECOND), 0.44],
  [bar(THIRD) - 0.1, 0.58],
  [bar(THIRD), 0.64],
  [bar(THIRD + 5.5), 1],
  [bar(THIRD + 8), 0.72],
  [bar(WIN), 0.74],
]
const part = (way: Way, much: number): Way =>
  way.map(([beat, loud]) => [beat, loud * much])

/** Long and short, there and back. The way back is a little lighter. */
const SWING = [
  { at: 0, beats: 1.7, heavy: 1.25 },
  { at: 2, beats: 0.7, heavy: 0.72 },
  { at: 3, beats: 1.7, heavy: 1 },
  { at: 5, beats: 0.7, heavy: 0.66 },
]
const PUSHED = { bites: 0.055, lifts: 0.2, trembles: 0.3 }
/** It pushes on the bass, and the short ones step up to the fifth or the third above. */
const swing = (octaves: number, much: number) =>
  BASS.flatMap(([from, note], nth) => {
    const [, chord] = CHORDS[nth]
    const above = voice([[0, chord]], "D3")[0][1]
    return SWING.flatMap(({ at, beats, heavy }) =>
      strokes({
        from: from + at,
        to: from + at + 1,
        every: 1,
        holds: beats,
        tones: [[from, higher(at === 2 || at === 5 ? above : note, octaves)]],
        weights: [heavy * much],
        way: LOW,
        how: PUSHED,
      }),
    )
  })
/** What ticks beside it, and faster from part to part. */
const ticks = (
  first: number,
  last: number,
  every: number,
  top: string,
  much: number,
) =>
  strokes({
    from: bar(first),
    to: bar(last),
    every,
    holds: 0.5,
    tones: voice(CHORDS, top),
    weights: TICKS[every],
    way: part(LOW, much),
  })
const TICKS: Readonly<Record<number, readonly number[]>> = {
  1: [0.9, 1, 0.7, 0.8, 0.95, 0.7],
  0.5: [1.15, 0.66, 0.84, 0.66, 0.94, 0.7],
  0.25: [1.2, 0.68, 0.8, 0.66, 0.92, 0.66, 0.8, 0.66, 0.9, 0.66, 0.8, 0.7],
}
const chordsUnder = (first: number, last: number, top: string) =>
  held(voice(CHORDS, top).slice(first, last), bar(last))

const ENDS: Way = [
  [bar(WIN), 0.58],
  [bar(WIN + 1), 0.46],
  [bar(WIN + 2.5), 0.14],
  [bar(FALL), 0.5],
  [bar(FALL + 1.5), 0.1],
]
const RESTS = { starts: { bites: 0.22 }, ends: { lifts: 1.8 } } as const
const SIGHS = { starts: { bites: 0.14 }, ends: { lifts: 1.4 } } as const
const SINGS = { starts: { bites: 0.2 }, ends: { lifts: 0.4 }, swell: 0.16 }

export const pendulum: Music = {
  pace: 84,
  far: 0.46,
  lines: {
    /** One player has the tune, and speaks against it once others take it up. */
    solo: {
      group: "cello",
      level: 0.92,
      notes: [
        ...sing(0, tuneOf(FIRST_PART), SONG, SINGS),
        ...sing(bar(SECOND), againstOf(SECOND_PART), part(SONG, 0.9), SINGS),
        ...sing(bar(THIRD), againstOf(THIRD_PART), part(SONG, 0.9), SINGS),
        // It swings once more, in major, and comes to rest in the middle.
        ...sing(bar(WIN), "Eb4:2 C4:1 G3:3 D4:2 B3:1 G3:6", ENDS, RESTS),
        ...sing(bar(FALL), "C4:2 Bb3:1 A3:2 F#3:4", ENDS, SIGHS),
      ],
    },
    song: {
      group: "violins",
      level: 0.68,
      notes: [
        ...sing(bar(SECOND), higher(tuneOf(SECOND_PART), 1), SONG, SINGS),
        ...sing(bar(THIRD), higher(tuneOf(THIRD_PART), 1), SONG, {
          ...SINGS,
          all: { trembles: 1.15 },
        }),
        ...sing(bar(WIN) + 6, "B4:9", part(ENDS, 0.8), RESTS),
      ],
    },
    songBelow: {
      group: "violas",
      level: 0.62,
      notes: sing(bar(THIRD), tuneOf(THIRD_PART), SONG, SINGS),
    },
    low: {
      group: "celli",
      level: 1.55,
      notes: [
        ...swing(0, 1),
        // Each swing is softer, and then it hangs still.
        ...[0, 3, 6, 9].map(
          (after, i) =>
            [
              bar(WIN) + after,
              "G2",
              i === 3 ? 5.5 : 2.4,
              i === 3
                ? [0.26, 0.2, 0.02]
                : [0.56 - i * 0.1, 0.4 - i * 0.08, 0.1],
              { bites: 0.08, lifts: i === 3 ? 1.6 : 0.3, trembles: 0.3 },
            ] as const,
        ),
        ...sing(bar(FALL), "Eb2:3 D2:6", ENDS, SIGHS),
      ],
    },
    /** Somebody among them is heard to bite. Who it is hangs on the color. */
    edge: { group: "cello", level: 0.85, notes: swing(0, 0.9) },
    lowAbove: {
      group: "celli",
      level: 0.95,
      notes: swing(1, 0.9).filter(([beat]) => beat >= bar(SECOND)),
    },
    /** Violas tick, a little less in time than a clock. */
    ticks: {
      group: "violas",
      level: 1.6,
      notes: [
        ...ticks(2, SECOND, 1, "Bb3", 0.55),
        ...ticks(SECOND, THIRD, 0.5, "Bb3", 0.6),
        ...ticks(THIRD, WIN, 0.25, "Bb3", 0.66),
      ],
    },
    ticksAbove: {
      group: "violins",
      level: 1.3,
      notes: [
        ...ticks(SECOND + 8, THIRD, 0.5, "D5", 0.56),
        ...ticks(THIRD, WIN, 0.25, "D5", 0.6),
      ],
    },
    violas: {
      group: "violas",
      level: 0.85,
      notes: [
        ...sing(bar(8), chordsUnder(8, WIN, "F4"), part(SONG, 0.62), {
          starts: { bites: 1.4 },
        }),
        ...sing(bar(WIN), "C4:6 B3:9", part(ENDS, 0.8), RESTS),
        ...sing(bar(FALL), "G4:3 F#4:2 D4:4", part(ENDS, 0.7), SIGHS),
      ],
    },
    high: {
      group: "violins",
      level: 0.55,
      notes: [
        ...sing(bar(16), chordsUnder(16, SECOND, "Bb5"), part(SONG, 0.5), {
          starts: { bites: 2 },
          all: { trembles: 0.4 },
        }),
        ...sing(bar(WIN), "G4:6 D5:9", part(ENDS, 0.9), RESTS),
      ],
    },
    floor: {
      group: "celli",
      level: 0.75,
      notes: sing(
        bar(SECOND + 8),
        held(BASS.slice(SECOND + 8, WIN), bar(WIN)),
        part(SONG, 0.8),
        { starts: { bites: 0.8 }, all: { bites: 0.3 } },
      ),
    },
  },
  deep: [
    ...deepBelow(BASS, BAR, [
      [4, 16, 0.08, 0.18],
      [16, SECOND, 0.16, 0.22],
      [SECOND, THIRD, 0.22, 0.36],
      [THIRD, THIRD + 6, 0.38, 0.62],
      [THIRD + 6, WIN, 0.42, 0.46],
    ]),
    [bar(WIN), "G1", 14, [0.3, 0.26, 0.16, 0.02]],
    [bar(FALL), "D2", 8, [0.3, 0.2, 0.03]],
  ],
  ground: [...rootsOf(CHORDS), [bar(WIN), "G2"], [bar(FALL), "D2"]],
}

const { leg, part: partOf } = legsIn(BAR)
export const pendulumWays = {
  bar: BAR,
  ways: [partOf(0, 2.2), partOf(1, 2.1), partOf(2, 1.25)],
  ends: { win: leg(WIN, 2.5, 1.9), fall: leg(FALL, 1.5, 2.2) },
} as const
