import { perBar, voice } from "../harmony"
import { moved, sing, strokes, type Way } from "../pen"
import { legsIn } from "./legs"
import type { Music, Written } from "../written"

/*
 * For a lord. One says something, and another says it after them, word for word. First
 * the other is two bars behind, then one, then half a bar and a single beat: somebody is at one's
 * heels. Once it is won, nobody answers any more.
 */
const BAR = 4
const bar = (nth: number) => nth * BAR
/** What is said, four bars each. All of them go together, however late one of them is. */
const SAYS = {
  asks: "D4:0.5 D4:0.5 D4:2 Eb4:1 D4:1.5 C4:0.5 Bb3:2 C4:0.5 C4:0.5 C4:2 D4:1 Bb3:1.5 A3:0.5 G3:2",
  insists:
    "D4:0.5 D4:0.5 D4:2 Eb4:1 F4:1.5 Eb4:0.5 D4:2 C4:0.5 C4:0.5 C4:2 D4:1 Bb3:1.5 A3:0.5 G3:2",
  rises:
    "G4:0.5 G4:0.5 G4:2 F4:1 G4:1.5 A4:0.5 Bb4:2 A4:0.5 A4:0.5 A4:2 G4:1 A4:1.5 C5:0.5 D5:2",
  gives:
    "G4:0.5 G4:0.5 G4:2 A4:1 Bb4:1.5 A4:0.5 G4:2 F4:0.5 F4:0.5 F4:2 Eb4:1 D4:1.5 Eb4:0.5 D4:2",
} as const
type Saying = keyof typeof SAYS
/** What the low bows stand on meanwhile, and what fills the middle. */
const LOW: Readonly<Record<Saying, string>> = {
  asks: "G2 Eb2 Bb2 G2",
  insists: "G2 Bb2 F2 G2",
  rises: "G2 Eb2 F2 D2",
  gives: "C2 G2 F2 D2",
}
const CHORDS: Readonly<Record<Saying, string>> = {
  asks: "Gm Eb Bb Gm",
  insists: "Gm Bb F Gm",
  rises: "Gm Eb F D1",
  gives: "Cm Gm Bb D1",
}

const SECOND = 24
const THIRD = 48
const WIN = 72
const FALL = 76
const OCTAVE = 7
/** What goes around ends as its first round ended: then nobody hears the seam. */
const FIRST_PART: readonly Saying[] = [
  ...(["asks", "rises", "insists"] as const),
  ...(["gives", "asks", "rises"] as const),
]
const SECOND_PART: readonly Saying[] = [
  ...(["insists", "rises", "asks"] as const),
  ...(["gives", "insists", "rises"] as const),
]
const THIRD_PART: readonly Saying[] = [
  ...(["insists", "gives", "asks"] as const),
  ...(["rises", "insists", "gives"] as const),
]
const ALL = [...FIRST_PART, ...SECOND_PART, ...THIRD_PART]

const WAY: Way = [
  [0, 0.26],
  [bar(12), 0.34],
  [bar(SECOND) - 0.1, 0.36],
  [bar(SECOND), 0.38],
  [bar(THIRD) - 0.1, 0.54],
  [bar(THIRD), 0.62],
  [bar(THIRD + 14), 1],
  [bar(THIRD + 17), 0.74],
  [bar(WIN), 0.72],
]
const part = (much: number): Way => WAY.map(([at, loud]) => [at, loud * much])
const FIRM = { starts: { bites: 0.07 }, ends: { lifts: 0.3 }, leaves: 1 }

/** One of them through a part of the fight, and so many beats behind the first. */
const voiceOf = (
  first: number,
  sayings: readonly Saying[],
  behind: number | readonly number[],
  octaves: number,
): Written[] => {
  const ends = bar(first + sayings.length * 4)
  const notes = sayings.flatMap((saying, i) => {
    const late = typeof behind === "number" ? behind : behind[i]
    const from = bar(first + i * 4) + late
    return sing(from, moved(SAYS[saying], octaves * OCTAVE), WAY, FIRM)
  })
  // Who comes nearer leaves something out, and nobody talks on into the next part.
  return notes.filter(
    ([at, , beats], i) =>
      at + beats <= Math.min(ends, notes[i + 1]?.[0] ?? ends) + 1e-6,
  )
}

/** Steps behind somebody: two, and a catch of the breath. */
const STEPS = [1.2, 0.9, 0, 0.85]
const RUNS = [1.25, 0.72, 0.9, 0.72, 1.1, 0.72, 0.95, 0.8]
const lowBows = (holds?: number): Written[] => {
  const tones = perBar(0, BAR, ALL.map((saying) => LOW[saying]).join(" "))
  const steps = [
    { from: 0, to: bar(THIRD), weights: STEPS, way: part(0.84) },
    { from: bar(THIRD), to: bar(WIN), weights: RUNS, way: part(0.82) },
  ]
  return steps.flatMap((one) => strokes({ ...one, every: 0.5, holds, tones }))
}
const CHORD_BARS = perBar(0, BAR, ALL.map((saying) => CHORDS[saying]).join(" "))
const hurries = (first: number, top: string, much: number) =>
  strokes({
    from: bar(first),
    to: bar(WIN),
    every: 0.25,
    tones: voice(CHORD_BARS, top),
    weights: [1.2, 0.7, 0.8, 0.7],
    way: part(much),
  })

const ENDS: Way = [
  [bar(WIN), 0.5],
  [bar(WIN + 3), 0.16],
  [bar(FALL), 0.4],
  [bar(FALL + 2), 0.12],
]
const LAST = { starts: { bites: 0.12 }, ends: { lifts: 1.6 } } as const

export const heels: Music = {
  pace: 68,
  far: 0.34,
  lines: {
    viola: {
      group: "viola",
      level: 0.95,
      notes: [
        ...voiceOf(0, FIRST_PART, 0, 0),
        // It says the last of it, and waits. Nothing comes.
        ...sing(bar(WIN), "Bb3:1.5 A3:0.5 G3:3 -:2 B3:4.5", ENDS, LAST),
      ],
    },
    /** The one behind. */
    celli: {
      group: "celli",
      level: 0.9,
      notes: [
        ...voiceOf(0, FIRST_PART, 8, -1),
        ...voiceOf(SECOND, SECOND_PART, 8, -1),
        ...voiceOf(THIRD, THIRD_PART, [4, 4, 2, 2, 4, 4], -1),
        // Now that one has the last word.
        ...sing(bar(FALL), "D3:0.5 D3:0.5 D3:2 Eb3:1 D3:3.5", ENDS, LAST),
      ],
    },
    violins: {
      group: "violins",
      level: 0.72,
      notes: [
        ...voiceOf(SECOND, SECOND_PART, 0, 0),
        ...voiceOf(THIRD, THIRD_PART, 0, 1),
      ],
    },
    violas: {
      group: "violas",
      level: 0.85,
      notes: [
        ...voiceOf(SECOND, SECOND_PART, 4, 0),
        ...voiceOf(THIRD, THIRD_PART, [2, 2, 1, 1, 2, 2], 0),
      ],
    },
    /** One of them leads the low bows, and is heard to bite. */
    leader: { group: "cello", level: 1.15, notes: lowBows(0.5) },
    low: {
      group: "celli",
      level: 0.8,
      notes: [...lowBows(0.56), ...sing(bar(WIN) + 2, "G2:9.5", ENDS, LAST)],
    },
    /** From the start others step in between, so that nobody stands still. */
    between: {
      group: "violas",
      level: 0.7,
      notes: strokes({
        from: bar(2),
        to: bar(SECOND),
        every: 0.5,
        holds: 0.5,
        tones: voice(CHORD_BARS, "Bb3"),
        weights: [0, 0.8, 1.1, 0],
        way: part(0.62),
      }),
    },
    hurries: {
      group: "violas",
      level: 0.5,
      notes: hurries(SECOND + 8, "Bb3", 0.45),
    },
    hurriesHigh: {
      group: "violins",
      level: 0.5,
      notes: hurries(THIRD, "D5", 0.5),
    },
  },
  deep: [
    [bar(8), "G1", 4, [0.03, 0.14, 0.1]],
    [bar(SECOND), "G1", 4, [0.1, 0.2, 0.14]],
    [bar(SECOND + 8), "G1", 4, [0.12, 0.24, 0.18]],
    [bar(SECOND + 16), "G1", 4, [0.14, 0.26, 0.2]],
    [bar(THIRD), "G1", 4, [0.2, 0.34, 0.3]],
    [bar(THIRD + 4), "C2", 4, [0.26, 0.38, 0.34]],
    [bar(THIRD + 8), "G1", 4, [0.34, 0.46, 0.4]],
    [bar(THIRD + 9), "Eb1", 4, [0.4, 0.5, 0.46]],
    [bar(THIRD + 12), "G1", 4, [0.44, 0.56, 0.5]],
    [bar(THIRD + 13), "Eb1", 4, [0.5, 0.64, 0.6]],
    [bar(THIRD + 14), "F1", 4, [0.58, 0.68, 0.6]],
    [bar(THIRD + 15), "D1", 4, [0.58, 0.6, 0.4]],
    [bar(THIRD + 20), "C2", 4, [0.26, 0.38, 0.3]],
    [bar(WIN) + 2, "G1", 9, [0.2, 0.18, 0.03]],
    [bar(FALL), "G1", 7, [0.3, 0.22, 0.03]],
  ],
  ground: [
    ...perBar(0, BAR, ALL.map((saying) => LOW[saying]).join(" ")),
    [bar(WIN), "G2"],
  ],
}

const { leg, inThrees } = legsIn(BAR)
export const heelsWays = {
  bar: BAR,
  ways: [
    { legs: inThrees(0, 2.9), again: 1 },
    { legs: inThrees(SECOND, 2.4), again: 1 },
    { legs: inThrees(THIRD, 1.3), again: 1 },
  ],
  ends: { win: leg(WIN, 3, 2), fall: leg(FALL, 2, 2.6) },
  swaps: { viola: { group: "violin", times: 2 } },
} as const
