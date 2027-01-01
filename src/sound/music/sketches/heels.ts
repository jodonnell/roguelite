import type { Music, Written } from "../written"
import { moved, sing, strokes, type Way } from "./pen"

/*
 * For a lord. One says something, and another says it after them, word for word. At first
 * the other is eight beats behind, then four, two and one: somebody is at one's
 * heels. Only in the last two bars all of them say it at once.
 */
const SAYS =
  "D4:0.5 D4:0.5 D4:2 Eb4:1 D4:1.5 C4:0.5 Bb3:2 C4:0.5 C4:0.5 C4:2 D4:1 Bb3:1.5 A3:0.5 G3:2"
const HALF_OF_IT = SAYS.split(" ").slice(0, 7).join(" ")
const MOST_OF_HALF = HALF_OF_IT.split(" ").slice(0, 6).join(" ")
const OCTAVE = 7
/** The fifth below, as a fugue would have it. */
const LOWER = -4

const WAY: Way = [
  [0, 0.15],
  [14, 0.22],
  [30, 0.28],
  [32, 0.3],
  [48, 0.4],
  [62, 0.5],
  [64, 0.52],
  [80, 0.76],
  [90, 1],
  [93, 0.8],
  [97, 0.12],
]
const part = (much: number): Way => WAY.map(([at, loud]) => [at, loud * much])
const FIRM = { starts: { bites: 0.07 }, ends: { lifts: 0.5 } } as const
const SOFT = { starts: { bites: 0.16 }, ends: { lifts: 0.9 } } as const

const says = (from: number, steps = 0, text = SAYS): Written[] =>
  sing(from, moved(text, steps), WAY, from < 32 ? SOFT : FIRM)

/** What the chords stand on, bar by bar, from where the low bows begin. */
const LOW = "G2 Eb2 C2 Eb2 G2 Eb2 Bb2 G2 C2 Eb2 Bb2 D2 G2 Eb2 Bb2 D2 Eb2 C2 D2"
  .split(" ")
  .map((note, i) => [16 + i * 4, note] as const)
/** Steps behind somebody: two, and a catch of the breath. */
const STEPS = [1.2, 0.9, 0, 0.85]
const HEAVY = [1.25, 0.72, 0.9, 0.72, 1.1, 0.72, 0.95, 0.8]
const lowBows = (
  from: number,
  to: number,
  weights: readonly number[],
  holds?: number,
) =>
  strokes({ from, to, every: 0.5, holds, tones: LOW, weights, way: part(0.82) })
const innerOf = (notes: string) =>
  notes.split(" ").map((note, i) => [48 + i * 4, note] as const)

const INNER = innerOf("G3 G3 F3 D4 G3 G3 F3 D4 G3 G3 A3")
const hurries = (from: number) =>
  strokes({
    from,
    to: 92.5,
    every: 0.25,
    tones: INNER,
    weights: [1.2, 0.7, 0.8, 0.7],
    way: part(0.5),
  })

/** All of them at once. */
const together = (octave: number, last: string) =>
  `D${octave}:0.5 D${octave}:0.5 D${octave}:2 Eb${octave}:1 D${octave}:0.5 D${octave}:0.5 ${last}:3.4`

export const heels: Music = {
  pace: 66,
  far: 0.34,
  lines: {
    viola: {
      group: "viola",
      level: 0.85,
      breaths: [0.6],
      notes: [
        ...says(1),
        ...sing(20, "G3:4 Bb3:4 A3:4 G3:3.5", part(0.55), SOFT),
        ...hurries(64.5),
      ],
    },
    cello: {
      group: "cello",
      level: 1.05,
      notes: [
        ...says(9, LOWER),
        ...says(25, LOWER, HALF_OF_IT),
        // Then this one leads the low bows, and is heard to bite.
        ...lowBows(34.5, 64.5, STEPS, 0.6),
        ...lowBows(64.5, 92.5, HEAVY, 0.6),
      ],
    },
    violin: {
      group: "violin",
      level: 0.62,
      notes: says(17, OCTAVE, SAYS),
    },
    violas: {
      group: "violas",
      level: 0.78,
      notes: [
        ...says(32.5),
        ...says(48.5),
        ...says(66.5),
        ...says(82.5, OCTAVE - 4, MOST_OF_HALF),
        ...sing(88.5, together(4, "G4"), WAY, FIRM),
      ],
    },
    celli: {
      group: "celli",
      level: 0.85,
      notes: [
        ...says(36.5, -OCTAVE),
        ...says(52.5, -OCTAVE, SAYS.replace(/ Bb3:1.5 A3:0.5 G3:2$/, "")),
        ...says(68.5, -OCTAVE),
      ],
    },
    celliAfter: {
      group: "celli",
      level: 0.85,
      notes: [
        ...says(81.5, -4, HALF_OF_IT.replace(/2$/, "1")),
        ...sing(88.5, together(3, "G3"), WAY, FIRM),
      ],
    },
    violins: {
      group: "violins",
      level: 0.72,
      notes: [
        ...says(40.5, OCTAVE),
        ...says(56.5, OCTAVE, HALF_OF_IT),
        ...says(64.5, OCTAVE),
        ...says(80.5, OCTAVE + 3, HALF_OF_IT),
        ...sing(88.5, together(5, "G5"), WAY, FIRM),
      ],
    },
    /** The same, when it has got so near that there is no telling who is first. */
    low: {
      group: "celli",
      level: 1,
      notes: [
        ...strokes({
          from: 16.5,
          to: 32.5,
          every: 1,
          holds: 0.9,
          tones: LOW,
          way: part(0.62),
          weights: [1.1, 0.85],
          how: { bites: 0.1 },
        }),
        ...lowBows(32.5, 64.5, STEPS),
        ...lowBows(64.5, 92.5, HEAVY),
        ...sing(92.5, "G2:4", WAY, { starts: { bites: 0.1 } }),
      ],
    },
    hurries: {
      group: "violas",
      level: 0.5,
      notes: hurries(48.5),
    },
    hurriesHigh: {
      group: "violins",
      level: 0.5,
      notes: strokes({
        from: 64.5,
        to: 92.5,
        every: 0.25,
        tones: innerOf("Bb4 Bb4 Bb4 D5 Bb4 Bb4 Bb4 A4 Bb4 C5 A4"),
        weights: [1.2, 0.7, 0.8, 0.7],
        way: part(0.55),
      }),
    },
  },
  deep: [
    [32.5, "G1", 4, [0.05, 0.2, 0.16]],
    [64.5, "G1", 4, [0.2, 0.34, 0.3]],
    [68.5, "Eb1", 4, [0.3, 0.38, 0.34]],
    [72.5, "Bb1", 4, [0.34, 0.42, 0.38]],
    [76.5, "D1", 4, [0.38, 0.48, 0.44]],
    [80.5, "Eb1", 4, [0.46, 0.56, 0.5]],
    [84.5, "C2", 4, [0.5, 0.6, 0.56]],
    [88.5, "D1", 4, [0.6, 0.7, 0.6]],
    [92.5, "G1", 4.5, [0.66, 0.4, 0.04]],
  ],
  ground: [[0, "G2"], ...LOW, [92, "G2"]],
}
