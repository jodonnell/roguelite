import { along, perBar, voice } from "../harmony"
import { sing, strokes, type Way } from "../pen"
import { legsIn } from "./legs"
import type { Music, Written } from "../written"

/*
 * For a lord. Seven short bows to a bar, in threes and twos, so that it leans forward
 * and never marches. First the bass can't leave its note. Then it climbs, a step
 * in each bar, and over it the same three notes come down to meet it. In the last part they
 * climb as well.
 */
const BAR = 3.5
const bar = (nth: number) => nth * BAR
/** Three and two and two. */
const LEANS = [1.25, 0.72, 0.8, 1.1, 0.72, 1.06, 0.74]

/** The figure: it stays, leans up for a moment, and falls. One note alone just stays. */
const figure = (notes: string) => {
  const [stays, leans, falls] = notes.split(" ")
  return leans ? `${stays}:2 ${leans}:0.5 ${falls}:1` : `${stays}:3.5`
}
const figures = (...lines: readonly string[]) =>
  lines.join(", ").split(", ").map(figure).join(" ")

/** In which bar each part of the fight begins, and how it ends. */
const SECOND = 24
const THIRD = 48
const WIN = 72
const FALL = 75

const LOW = [
  "G2 G2 G2 G2 G2 G2 A2 G2",
  "G2 G2 G2 G2 F2 F2 D2 D2",
  "G2 G2 Eb2 Eb2 C2 C2 D2 D2",
  "G2 A2 Bb2 C3 D3 Eb3 F3 F#3",
  "Eb2 F2 G2 A2 Bb2 C3 D3 D3",
  "C2 D2 Eb2 F2 G2 A2 Bb2 D2",
  "G2 A2 Bb2 C3 D3 Eb3 F3 F#3",
  "G2 Bb2 C3 D3 Eb3 F3 G3 D3",
  "Eb2 F2 G2 A2 Bb2 C3 C#3 D3",
].join(" ")
const CHORDS = [
  "Gm Gm Cm Gm Eb Cm D5 Gm",
  "Gm Eb Cm Gm F Bb D D",
  "Gm Gm Eb Eb Cm Cm D D",
  "Gm F Bb Cm Gm Eb F D",
  "Eb F Gm F Bb Cm Gm D",
  "Cm Gm Eb F Gm F Bb D",
  "Gm F Bb Cm Gm Eb F D",
  "Gm Bb Cm Gm Eb F Gm D",
  "Eb F Gm F Bb Cm A7 D",
].join(" ")
/** The note under each chord, for whoever joins in below. */
const GROUND = CHORDS.replaceAll("D5", "D")
  .replaceAll("A7", "D")
  .split(" ")
  .map((chord, i) => [bar(i), `${chord.replace("m", "")}2`] as const)

const DRIVES: Way = [
  [0, 0.06],
  [bar(2), 0.18],
  [bar(8), 0.24],
  [bar(SECOND) - 0.1, 0.28],
  [bar(SECOND), 0.36],
  [bar(THIRD) - 0.1, 0.5],
  [bar(THIRD), 0.56],
  [bar(THIRD + 7), 0.86],
  [bar(THIRD + 10), 0.7],
  [bar(WIN), 0.76],
]
const SINGS: Way = [
  [0, 0.2],
  [bar(12), 0.3],
  [bar(SECOND) - 0.1, 0.32],
  [bar(SECOND), 0.36],
  [bar(THIRD) - 0.1, 0.52],
  [bar(THIRD), 0.58],
  [bar(THIRD + 6), 1],
  [bar(THIRD + 8), 0.84],
  [bar(THIRD + 12), 0.7],
  [bar(WIN), 0.84],
]
const part = (way: Way, much: number): Way =>
  way.map(([beat, loud]) => [beat, loud * much])

const CHORD_BARS = perBar(0, BAR, CHORDS)
const from = (nth: number) => CHORD_BARS.filter(([beat]) => beat >= bar(nth))
const lowBows = (holds?: number) =>
  strokes({
    from: 0,
    to: bar(WIN),
    every: 0.5,
    holds,
    tones: perBar(0, BAR, LOW),
    weights: LEANS,
    way: DRIVES,
  })
/** The same seven in the middle, and then twice as many. */
const inner = (top: string, first: number) => [
  ...strokes({
    from: bar(first),
    to: bar(THIRD),
    every: 0.5,
    tones: voice(from(first), top),
    weights: LEANS,
    way: part(DRIVES, 0.7),
  }),
  ...strokes({
    from: bar(THIRD),
    to: bar(WIN),
    every: 0.25,
    tones: voice(from(THIRD), top),
    weights: LEANS.flatMap((one) => [one, 0.7]),
    way: part(DRIVES, 0.62),
  }),
]

const ALONE = figures(
  "D4, D4 Eb4 Bb3, C4, D4 Eb4 Bb3, G4 F4 Eb4, Eb4 D4 C4, A3, Bb3",
  "G4 A4 D4, G4 F4 Eb4, Eb4 F4 C4, D4 Eb4 Bb3, C4 D4 A3, Bb3 C4 F3, A3 Bb3 F#3, A3",
  "Bb3, D4 Eb4 G4, G4, Bb4 A4 G4, G4 F4 Eb4, Eb4 D4 C4, D4 Eb4 A3, A3 Bb3 F#3",
)
const COMES_DOWN = figures(
  "D5 Eb5 Bb4, C5 D5 A4, Bb4 C5 F4, G4 A4 Eb4, D5 Eb5 Bb4, Bb4 C5 G4, C5 D5 A4, A4 Bb4 F#4",
  "G4, A4 Bb4 F4, Bb4 C5 G4, C5 D5 A4, D5 Eb5 Bb4, Eb5 F5 C5, Bb4 C5 G4, A4 Bb4 F#4",
  "Eb5 F5 C5, D5 Eb5 Bb4, Bb4 C5 G4, A4 Bb4 F4, G4 A4 D4, C5 D5 A4, D5 Eb5 F4, F#4 G4 D4",
)
const CLIMBS = figures(
  "D5 Eb5 Bb4, C5 D5 A4, D5 Eb5 Bb4, Eb5 F5 C5, G5 A5 D5, Bb5 C6 G5, C6 D6 A5, A5 Bb5 F#5",
  "Bb5 C6 G5, F5 G5 D5, G5 A5 Eb5, Bb5 C6 G5, G5 A5 Bb4, A5 Bb5 F5, Bb5 C6 D5, A5 Bb5 F#5",
  "G5 A5 Eb5, A5 Bb5 F5, Bb5 C6 G5, A5 Bb5 F5, D5 Eb5 Bb5, C6 D6 G5, A5 Bb5 E5, F#5 G5 D5",
)
const down: Written[] = sing(bar(SECOND), COMES_DOWN, SINGS, {
  starts: { bites: 0.14 },
})
const up: Written[] = sing(bar(THIRD), CLIMBS, SINGS, {
  starts: { bites: 0.12 },
  all: { trembles: 1.15 },
})

const ENDS: Way = [
  [bar(WIN), 0.66],
  [bar(WIN + 1), 0.5],
  [bar(FALL) - 0.5, 0.06],
]
const SIGHS: Way = [
  [bar(FALL), 0.34],
  [bar(FALL + 2), 0.14],
]
const RESTS = { starts: { bites: 0.12 }, ends: { lifts: 1.6 } } as const

export const stairs: Music = {
  pace: 69,
  far: 0.36,
  lines: {
    /** One of them leads, and is heard to bite. */
    leader: { group: "cello", level: 0.9, notes: lowBows(0.6) },
    low: {
      group: "celli",
      level: 0.7,
      notes: [
        ...lowBows(),
        // The foot of the stairs.
        ...sing(bar(WIN), "D3:1 C3:1 G2:7", ENDS, RESTS),
      ],
    },
    /** The steps of the stairs, held, so that one hears them go up. */
    steps: {
      group: "celli",
      level: 0.5,
      notes: sing(
        bar(SECOND),
        LOW.split(" ")
          .slice(SECOND)
          .map((note) => `${note}:${BAR}`)
          .join(" "),
        part(SINGS, 0.9),
      ),
    },
    alone: {
      group: "viola",
      level: 0.8,
      notes: [
        ...sing(0, ALONE, SINGS),
        ...sing(bar(WIN), "Bb3:1 C4:1 B3:7", ENDS, RESTS),
        // Once more the three notes, and nobody is there to meet them.
        ...sing(bar(FALL), "D4:2 Eb4:1 Bb3:4", SIGHS, RESTS),
      ],
    },
    innerHigh: { group: "violas", level: 0.62, notes: inner("Eb4", 8) },
    innerLow: { group: "violas", level: 0.6, notes: inner("Bb3", 16) },
    violins: {
      group: "violins",
      level: 0.72,
      notes: [...down, ...up, ...sing(bar(WIN), "G4:1 A4:1 G4:7", ENDS, RESTS)],
    },
    seconds: {
      group: "violins",
      level: 0.58,
      notes: [
        // They join in once the bass has climbed for the first time.
        ...along(
          down.filter(([beat]) => beat >= bar(SECOND + 8)),
          CHORD_BARS,
        ),
        ...along(up, CHORD_BARS),
        ...sing(bar(WIN), "D4:9", ENDS, RESTS),
      ],
    },
  },
  deep: [
    [bar(8), "G1", bar(4), [0.03, 0.1, 0.1]],
    [bar(20), "C2", bar(2), [0.06, 0.14, 0.12]],
    [bar(SECOND), "G1", bar(2), [0.14, 0.2, 0.18]],
    [bar(SECOND + 8), "Eb1", bar(2), [0.16, 0.24, 0.2]],
    [bar(SECOND + 16), "C2", bar(2), [0.18, 0.28, 0.24]],
    [bar(SECOND + 20), "G1", bar(2), [0.2, 0.3, 0.26]],
    [bar(THIRD), "G1", bar(2), [0.24, 0.34, 0.3]],
    [bar(THIRD + 4), "D2", bar(1), [0.34, 0.44, 0.42]],
    [bar(THIRD + 5), "Eb2", bar(1), [0.42, 0.5, 0.46]],
    [bar(THIRD + 6), "F1", bar(1), [0.46, 0.6, 0.54]],
    [bar(THIRD + 7), "D1", bar(1), [0.5, 0.6, 0.5]],
    [bar(THIRD + 8), "G1", bar(2), [0.4, 0.4, 0.32]],
    [bar(THIRD + 16), "Eb1", bar(2), [0.3, 0.42, 0.34]],
    [bar(THIRD + 20), "Bb1", bar(2), [0.32, 0.42, 0.34]],
    [bar(WIN) + 2, "G1", 7, [0.3, 0.24, 0.03]],
    [bar(FALL), "G1", 6, [0.24, 0.2, 0.03]],
  ],
  ground: [...GROUND, [bar(WIN), "G2"]],
}

const { leg, inThrees } = legsIn(BAR)
/** For each part of the fight three legs, of which the first is its way in. */
export const stairsWays = {
  bar: BAR,
  ways: [
    { legs: inThrees(0, 2.4), again: 0 },
    { legs: inThrees(SECOND, 2.1), again: 0 },
    { legs: inThrees(THIRD, 1.25), again: 1 },
  ],
  ends: { win: leg(WIN, 3, 1.5), fall: leg(FALL, 2, 2.1) },
  /** Whoever stays so long hears it from others. */
  swaps: {
    alone: { group: "cello", times: 0.5 },
    leader: { group: "viola", times: 2 },
  },
} as const
