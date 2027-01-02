import { held, perBar, voice } from "../harmony"
import { sing, strokes, type Way } from "../pen"
import type { Music } from "../written"
import { deepBelow, higher, legsIn, PART, perBarOf, rootsOf } from "./legs"

/*
 * For lords that don't keep still. Low bows push in waves: each comes in over two bars and draws
 * back, and the next is there before one has found one's feet. Over it somebody asks the same
 * four notes again and again, and always ends on a sigh. Only once it is won, the last
 * of them is a major one, and there is an answer.
 */
const BAR = 4
const bar = (nth: number) => nth * BAR
const SECOND = PART
const THIRD = PART * 2
const WIN = PART * 3
const FALL = WIN + 3

/** Eight bars each: what they stand on, the tune, and who speaks against it. */
const ASKS = {
  bass: "G2 G2 Eb2 C2 Bb2 A2 D2 D2",
  chords: "Gm Gm Eb Cm Gm Adim D D",
  tune: [
    "-:1 D3:1 G3:1.5 A3:0.5 Bb3:3 A3:0.5 G3:0.5 G3:2 Bb3:1 Eb4:1 D4:1.5 C4:2.5",
    "-:1 D4:1 Bb3:1.5 A3:0.5 C4:2 Bb3:1 A3:1 A3:1.5 Bb3:0.5 F#3:2 G3:1 F#3:2 -:1",
  ].join(" "),
  against: [
    "D4:2 C4:1 Bb3:1 G3:2 D4:1 Eb4:1 Eb4:2 D4:1 C4:1 G3:2 C4:1 D4:1",
    "Bb3:2 C4:1 D4:1 Eb4:3 C4:1 D4:2 C4:1 Bb3:1 A3:2 C4:1 A3:1",
  ].join(" "),
}
const INSISTS = {
  bass: "G2 F2 Eb2 D2 C2 Bb2 A2 D2",
  chords: "Gm Dm Eb Bb Cm Gm Adim D",
  tune: [
    "-:1 G3:1 Bb3:1.5 C4:0.5 D4:3 C4:0.5 Bb3:0.5 Bb3:2 C4:1 Eb4:1 F4:2 Eb4:1 D4:1",
    "-:1 Eb4:1 C4:1.5 Bb3:0.5 D4:2 Bb3:1 G3:1 A3:1.5 Bb3:0.5 C4:2 Bb3:1 A3:2 -:1",
  ].join(" "),
  against: [
    "Bb3:2 D4:1 Eb4:1 F4:1.5 D4:0.5 A3:2 G3:2 Bb3:1 C4:1 D4:2 C4:1 Bb3:1",
    "G3:2 Eb4:1 D4:1 Bb3:3 D4:1 Eb4:3 C4:1 D4:2 C4:2",
  ].join(" "),
}
const REACHES = {
  bass: "Eb2 Eb2 D2 G2 C2 A2 D2 F#2",
  chords: "Eb Eb Bb Gm Cm Adim D D",
  tune: [
    "-:1 Bb3:1 Eb4:1.5 F4:0.5 G4:2.5 F4:0.5 Eb4:1 F4:2 D4:1 Bb3:1 D4:3 C4:0.5 Bb3:0.5",
    "C4:2 Eb4:1 D4:1 C4:3 Bb3:1 A3:2 D4:1 C4:1 Bb3:1 A3:1 F#3:1 -:1",
  ].join(" "),
  against: [
    "G3:2 Bb3:1 G3:1 Bb3:2 Eb4:2 D4:2 F4:1 D4:1 Bb3:2 A3:1 G3:1",
    "Eb4:2 C4:1 G3:1 Eb4:2 D4:1 C4:1 F#3:2 A3:1 D4:1 D4:2 C4:2",
  ].join(" "),
}
/** The crest: the same chords as where it reaches, and now it gets there. */
const CREST =
  "Bb4:1 Eb5:1.5 F5:0.5 G5:1 Bb5:3 A5:0.5 G5:0.5 F5:2 Bb5:1 C6:1 D6:3 C6:0.5 Bb5:0.5 " +
  "C6:1.5 D6:0.5 Eb6:2 Eb6:1 D6:1 C6:2 Bb5:1 A5:2 F#5:1 G5:1 A5:1 F#5:1.5 -:0.5"

const FIRST_PART = [ASKS, INSISTS, REACHES]
const SECOND_PART = [INSISTS, REACHES, ASKS]
const THIRD_PART = [REACHES, ASKS, INSISTS]
const ALL = [...FIRST_PART, ...SECOND_PART, ...THIRD_PART]
const BASS = perBarOf(BAR, ALL.map(({ bass }) => bass).join(" "))
const CHORDS = perBar(0, BAR, ALL.map(({ chords }) => chords).join(" "))
const tuneOf = (part: typeof ALL) => part.map(({ tune }) => tune).join(" ")
const againstOf = (part: typeof ALL) =>
  part.map(({ against }) => against).join(" ")

const LOW: Way = [
  [0, 0.34],
  [bar(SECOND) - 0.1, 0.42],
  [bar(SECOND), 0.46],
  [bar(THIRD) - 0.1, 0.58],
  [bar(THIRD), 0.66],
  [bar(THIRD + 5), 0.9],
  [bar(THIRD + 9), 0.68],
  [bar(WIN), 0.72],
]
const SONG: Way = [
  [0, 0.3],
  [bar(5), 0.4],
  [bar(SECOND) - 0.1, 0.42],
  [bar(SECOND), 0.42],
  [bar(THIRD) - 0.1, 0.56],
  [bar(THIRD), 0.66],
  [bar(THIRD + 4.5), 1],
  [bar(THIRD + 8), 0.7],
  [bar(WIN), 0.72],
]
const part = (way: Way, much: number): Way =>
  way.map(([beat, loud]) => [beat, loud * much])

/** A wave of two bars: it comes in, breaks, and draws back. Each other push is lighter. */
const WAVE = [
  [0.78, 0.5, 0.66, 0.56, 0.8, 0.66, 0.94, 0.82],
  [1.3, 0.94, 1.1, 0.8, 0.94, 0.62, 0.74, 0.48],
].flat()
const waves = (holds: number) =>
  strokes({
    from: 0,
    to: bar(WIN),
    every: 0.5,
    holds,
    tones: BASS,
    weights: WAVE,
    way: LOW,
  })
/** In between the pushes, twice as fast: the water never lies still. */
const between = (first: number, last: number, top: string, much: number) =>
  strokes({
    from: bar(first),
    to: bar(last),
    every: 0.25,
    tones: voice(CHORDS, top),
    weights: WAVE.flatMap((one) => [one * 0.8, one]),
    way: part(LOW, much),
  })
const chordsUnder = (first: number, last: number, top: string) =>
  held(voice(CHORDS, top).slice(first, last), bar(last))

const ENDS: Way = [
  [bar(WIN), 0.42],
  [bar(WIN + 1.5), 0.6],
  [bar(WIN + 3), 0.16],
  [bar(FALL), 0.46],
  [bar(FALL + 2), 0.1],
]
const RESTS = { starts: { bites: 0.25 }, ends: { lifts: 1.8 } } as const
const SIGHS = { starts: { bites: 0.14 }, ends: { lifts: 1.4 } } as const
const SINGS = { starts: { bites: 0.2 }, ends: { lifts: 0.4 }, swell: 0.18 }

export const undertow: Music = {
  pace: 66,
  far: 0.4,
  lines: {
    /** One player, who asks. In the second part it speaks against those who have taken it up. */
    solo: {
      group: "cello",
      level: 0.95,
      notes: [
        ...sing(0, tuneOf(FIRST_PART), SONG, SINGS),
        ...sing(bar(SECOND), againstOf(SECOND_PART), part(SONG, 0.9), SINGS),
        ...sing(bar(THIRD), againstOf(THIRD_PART), part(SONG, 0.9), SINGS),
        // The same four notes, and the last of them is another.
        ...sing(
          bar(WIN),
          "D3:1 G3:1.5 A3:0.5 Bb3:1 C4:1 A3:1 G3:1 A3:0.5 B3:4.5",
          ENDS,
          RESTS,
        ),
        ...sing(bar(FALL), "-:0.5 Bb3:1 A3:1 G3:1.5 F#3:3.5", ENDS, SIGHS),
      ],
    },
    song: {
      group: "violins",
      level: 0.68,
      notes: [
        ...sing(bar(SECOND), higher(tuneOf(SECOND_PART), 1), SONG, SINGS),
        ...sing(bar(THIRD), CREST, SONG, { ...SINGS, all: { trembles: 1.15 } }),
        ...sing(
          bar(THIRD + 8),
          higher(tuneOf([ASKS, INSISTS]), 1),
          SONG,
          SINGS,
        ),
        ...sing(bar(WIN) + 4, "C5:1 A4:1 G4:6", part(ENDS, 0.8), RESTS),
      ],
    },
    /** An octave below the crest, so that it isn't thin. */
    songBelow: {
      group: "violas",
      level: 0.62,
      notes: sing(
        bar(THIRD),
        `${higher(CREST, -1)} ${tuneOf([ASKS, INSISTS])}`,
        SONG,
        SINGS,
      ),
    },
    low: {
      group: "celli",
      level: 2.5,
      notes: [
        ...waves(0.66),
        ...sing(bar(WIN), "Eb2:4 C2:2 G2:6", ENDS, RESTS),
        // It goes on for a moment, and slower, and then it has no more strength.
        ...[0, 0.5, 1, 1.75, 2.75, 4.25, 6].map(
          (after, i) =>
            [
              bar(FALL) + after,
              "D2",
              0.36,
              [0.5 - i * 0.06, 0.38 - i * 0.05, 0.12],
              { bites: 0.05, lifts: 0.3, trembles: 0.2 },
            ] as const,
        ),
      ],
    },
    /** Somebody among them is heard to bite. Who it is hangs on the color. */
    edge: { group: "cello", level: 1.4, notes: waves(0.5) },
    lowAbove: {
      group: "celli",
      level: 1.2,
      notes: strokes({
        from: bar(SECOND),
        to: bar(WIN),
        every: 0.5,
        tones: BASS.map(([beat, note]) => [beat, higher(note, 1)]),
        weights: WAVE,
        way: LOW,
      }),
    },
    /** Held chords: they darken what is asked, without a word. */
    violas: {
      group: "violas",
      level: 0.95,
      notes: [
        ...sing(bar(4), chordsUnder(4, SECOND, "Bb3"), part(SONG, 0.62), {
          starts: { bites: 1.4 },
        }),
        ...sing(bar(WIN) + 1, "G3:3 Eb4:1 C4:1 B3:6", ENDS, RESTS),
        ...sing(bar(FALL), "D4:3 C4:5", part(ENDS, 0.7), SIGHS),
      ],
    },
    violasAbove: {
      group: "violas",
      level: 0.85,
      notes: [
        ...sing(bar(12), chordsUnder(12, SECOND, "F4"), part(SONG, 0.62), {
          starts: { bites: 1.4 },
        }),
        ...sing(bar(WIN) + 6, "D4:6", ENDS, RESTS),
      ],
    },
    between: {
      group: "violas",
      level: 2.2,
      notes: between(SECOND, THIRD, "Bb3", 0.6),
    },
    betweenAbove: {
      group: "violins",
      level: 1.1,
      notes: between(SECOND + 8, WIN, "D5", 0.62),
    },
    betweenBelow: {
      group: "violas",
      level: 1.9,
      notes: between(THIRD, WIN, "G4", 0.7),
    },
    /** One note far above, as thin as a thread. */
    high: {
      group: "violins",
      level: 0.55,
      notes: [
        ...sing(bar(16), chordsUnder(16, SECOND, "Bb5"), part(SONG, 0.5), {
          starts: { bites: 2 },
          all: { trembles: 0.4 },
        }),
        ...sing(bar(WIN) + 6, "D5:6", ENDS, RESTS),
      ],
    },
    floor: {
      group: "celli",
      level: 0.8,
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
      [8, 16, 0.08, 0.16],
      [16, SECOND, 0.12, 0.2],
      [SECOND, THIRD, 0.2, 0.34],
      [THIRD, THIRD + 6, 0.36, 0.6],
      [THIRD + 6, WIN, 0.4, 0.44],
    ]),
    [bar(WIN), "Eb1", 4, [0.1, 0.24, 0.2]],
    [bar(WIN) + 6, "G1", 6, [0.24, 0.2, 0.03]],
    [bar(FALL), "D2", 7, [0.3, 0.2, 0.03]],
  ],
  ground: [
    ...rootsOf(CHORDS),
    [bar(WIN), "Eb2"],
    [bar(WIN) + 6, "G2"],
    [bar(FALL), "D2"],
  ],
}

const { leg, part: partOf } = legsIn(BAR)
export const undertowWays = {
  bar: BAR,
  ways: [partOf(0, 2.6), partOf(1, 2.2), partOf(2, 1.25)],
  ends: { win: leg(WIN, 3, 1.6), fall: leg(FALL, 2, 2.2) },
} as const
