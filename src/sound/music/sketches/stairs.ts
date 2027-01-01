import type { Music, Written } from "../written"
import { sing, strokes, type Way } from "./pen"

/*
 * For a lord. Seven short bows to a bar, in threes and twos, so that it leans forward
 * and never marches. First the bass can't leave its note. Then it climbs, a step
 * in each bar, and over it the same three notes come down to meet it. In the end they
 * climb as well.
 */
const BAR = 3.5
const bar = (nth: number) => nth * BAR
/** Three and two and two. */
const LEANS = [1.25, 0.72, 0.8, 1.1, 0.72, 1.06, 0.74]

/** One note, or one pair, for each bar from the first on. */
const perBar = (from: number, notes: readonly string[]) =>
  notes.map((note, i) => [bar(from + i), note] as const)
/** The figure: it stays, leans up for a moment, and falls. */
const figure = (notes: string) => {
  const [stays, leans, falls] = notes.split(" ")
  return `${stays}:2 ${leans}:0.5 ${falls}:1`
}
const figures = (...all: readonly string[]) => all.map(figure).join(" ")

const LOW =
  "G2 G2 G2 G2 G2 G2 A2 D2 " +
  "G2 A2 Bb2 C3 D3 Eb3 F3 F#3 G3 D3 " +
  "G2 A2 Bb2 C3 D3 Eb3 F3 F#3 G2 G2"
const GROUND =
  "G2 G2 G2 G2 G2 G2 D2 D2 " +
  "G2 F2 Bb2 C2 G2 Eb2 F2 D2 G2 D2 " +
  "G2 F2 Bb2 C2 G2 Eb2 F2 D2 G2 G2"
const DRIVES: Way = [
  [0, 0.05],
  [bar(2), 0.17],
  [bar(7), 0.24],
  [bar(8), 0.3],
  [bar(15), 0.42],
  [bar(17), 0.36],
  [bar(18), 0.52],
  [bar(25), 0.86],
  [bar(26), 0.7],
  [bar(27), 0.26],
  [bar(28), 0.06],
]
const half = (way: Way, part: number): Way =>
  way.map(([beat, loud]) => [beat, loud * part])
const SINGS: Way = [
  [0, 0.16],
  [bar(5), 0.3],
  [bar(8), 0.24],
  [bar(12), 0.4],
  [bar(15), 0.46],
  [bar(17.5), 0.34],
  [bar(18), 0.5],
  [bar(22), 0.72],
  [bar(24.5), 1],
  [bar(26), 0.7],
  [bar(28), 0.1],
]
const inner = (from: number, to: number, notes: readonly string[]) =>
  strokes({
    from: bar(from),
    to: bar(to),
    every: 0.5,
    tones: perBar(from, notes),
    weights: LEANS,
    way: half(DRIVES, 0.7),
  })
const fast = (notes: readonly string[]): Written[] =>
  strokes({
    from: bar(18),
    to: bar(26),
    every: 0.25,
    tones: perBar(18, notes),
    weights: LEANS.flatMap((one) => [one, 0.7]),
    way: half(DRIVES, 0.62),
  })

/** Where they climb: one figure for each bar. */
const inBars = (bars: string) => figures(...bars.split(", "))
const TOP = inBars(
  "D5 Eb5 Bb4, C5 D5 A4, D5 Eb5 Bb4, Eb5 F5 C5, " +
    "G5 A5 D5, Bb5 C6 G5, C6 D6 A5, A5 Bb5 F#5",
)
const BELOW = inBars(
  "Bb4 C5 G4, A4 Bb4 F4, Bb4 C5 F4, G4 A4 Eb4, " +
    "Bb4 C5 G4, G4 A4 Eb4, A4 Bb4 F4, F#4 G4 D4",
)

export const stairs: Music = {
  pace: 69,
  far: 0.36,
  lines: {
    low: {
      group: "celli",
      level: 0.7,
      notes: strokes({
        from: 0,
        to: bar(27.5),
        every: 0.5,
        tones: perBar(0, LOW.split(" ")),
        weights: LEANS,
        way: DRIVES,
      }),
    },
    /** One of them leads, and is heard to bite. */
    leader: {
      group: "cello",
      level: 0.9,
      notes: strokes({
        from: 0,
        to: bar(27.5),
        every: 0.5,
        holds: 0.6,
        tones: perBar(0, LOW.split(" ")),
        weights: LEANS,
        way: DRIVES,
      }),
    },
    /** The steps of the stairs, held, so that one hears them go up. */
    steps: {
      group: "celli",
      level: 0.5,
      notes: [
        ...sing(
          bar(8),
          "G2:3.5 A2:3.5 Bb2:3.5 C3:3.5 D3:3.5 Eb3:3.5 F3:3.5 F#3:3.5 G3:3.5 D3:3",
          half(SINGS, 0.9),
        ),
        ...sing(
          bar(18),
          "G2:3.5 A2:3.5 Bb2:3.5 C3:3.5 D3:3.5 Eb3:3.5 F3:3.5 F#3:3.5 G2:6.5",
          SINGS,
        ),
      ],
    },
    alone: {
      group: "viola",
      level: 0.75,
      breaths: [bar(1) - 0.4],
      notes: sing(
        bar(1),
        `${figure("D4 Eb4 Bb3")} C4:3.5 ${figures("D4 Eb4 Bb3", "G4 F4 Eb4", "Eb4 D4 C4")} A3:3.5 C4:1.5 A3:1.9`,
        SINGS,
      ),
    },
    innerHigh: {
      group: "violas",
      level: 0.62,
      notes: [
        ...inner(4, 8, ["Bb3", "C4", "C4", "A3"]),
        ...inner(8, 18, "Bb3 C4 D4 Eb4 D4 Eb4 C4 D4 D4 C4".split(" ")),
        ...fast("D4 C4 D4 Eb4 D4 Eb4 F4 D4".split(" ")),
      ],
    },
    innerLow: {
      group: "violas",
      level: 0.6,
      notes: [
        ...inner(8, 18, "G3 F3 F3 G3 Bb3 G3 A3 A3 Bb3 A3".split(" ")),
        ...fast("Bb3 F3 F3 G3 G3 Bb3 C4 A3".split(" ")),
      ],
    },
    violins: {
      group: "violins",
      level: 0.72,
      notes: [
        ...sing(
          bar(8),
          `${figures("D5 Eb5 Bb4", "C5 D5 A4", "Bb4 C5 F4", "G4 A4 Eb4", "D5 Eb5 Bb4", "Bb4 C5 G4", "C5 D5 A4", "A4 Bb4 F#4")} G4:3.5 A4:3`,
          SINGS,
          { starts: { bites: 0.5 } },
        ),
        ...sing(bar(18), `${TOP} G5:5`, SINGS, {
          starts: { bites: 0.12 },
          all: { trembles: 1.15 },
          ends: { lifts: 1.4 },
        }),
      ],
    },
    seconds: {
      group: "violins",
      level: 0.62,
      notes: sing(bar(18), `${BELOW} D4:5.5`, SINGS, {
        starts: { bites: 0.12 },
        ends: { lifts: 1.4 },
      }),
    },
  },
  deep: [
    [bar(8), "G1", BAR * 2, [0.05, 0.2, 0.2]],
    [bar(18), "G1", BAR * 2, [0.2, 0.34, 0.3]],
    [bar(20), "Bb1", BAR, [0.3, 0.4, 0.36]],
    [bar(21), "C2", BAR, [0.36, 0.46, 0.42]],
    [bar(22), "D2", BAR, [0.4, 0.5, 0.44]],
    [bar(23), "Eb2", BAR, [0.44, 0.54, 0.5]],
    [bar(24), "F1", BAR, [0.5, 0.62, 0.56]],
    [bar(25), "D1", BAR, [0.56, 0.66, 0.6]],
    [bar(26), "G1", BAR * 1.7, [0.6, 0.4, 0.05]],
  ],
  ground: perBar(0, GROUND.split(" ")),
}
