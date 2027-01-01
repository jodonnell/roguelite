import { sing, type Way } from "../pen"
import type { Music, Written } from "../written"

/*
 * Over the Roofs. Stars far above, slate far below, and nothing in between but one who
 * looks up. High violins stand nearly still, and now and then some of them go out. They have
 * an E, which nobody indoors has: that is the cold clear light.
 */
/** For so many beats each, which stars there are, from the highest on, and the slate. */
const SPAN = 10
const SKY = [
  ["D6", "-", "-", "G2"],
  ["D6", "A5", "G5", "G2"],
  ["C6", "G5", "E5", "C2"],
  ["D6", "A5", "F5", "D2"],
  ["C6", "G5", "E5", "C2"],
  ["Bb5", "G5", "D5", "G2"],
  ["C6", "A5", "-", "F2"],
  ["D6", "A5", "Eb5", "Eb2"],
  ["D6", "A5", "F#5", "D2"],
  ["D6", "Bb5", "G5", "G2"],
  ["E6", "C6", "G5", "C2"],
  ["Eb6", "Bb5", "G5", "Eb2"],
  ["C6", "A5", "F5", "F2"],
  ["D6", "A5", "F#5", "D2"],
  ["D6", "-", "G5", "G2"],
  ["C6", "G5", "E5", "C2"],
  ["D6", "A5", "-", "G2"],
] as const
const at = (nth: number) => nth * SPAN

const STARS: Way = [
  [0, 0.05],
  [at(1), 0.14],
  [at(5), 0.19],
  [at(9), 0.24],
  [at(11.4), 0.44],
  [at(13), 0.24],
  [at(15), 0.13],
  [at(17), 0.03],
]
const LOOKS: Way = [
  [0, 0.18],
  [at(5), 0.26],
  [at(9), 0.34],
  [at(11), 0.74],
  [at(12.4), 0.34],
  [at(17), 0.1],
]
/** Cold hands on thin strings. */
const STILL = {
  starts: { bites: 2.4 },
  ends: { lifts: 2.4 },
  all: { trembles: 0.22 },
  swell: 0.2,
} as const
/** They don't change all at once: each row of them a little after the one above. */
const stars = (row: 0 | 1 | 2, late: number): Written[] =>
  sing(
    0.5 + late,
    SKY.map((sky) => `${sky[row]}:${SPAN}`).join(" "),
    STARS,
    STILL,
  )
const looks = (from: number, text: string): Written[] =>
  sing(from, text, LOOKS, {
    starts: { bites: 0.9 },
    ends: { lifts: 1.5 },
    all: { trembles: 0.75, slides: 0.32 },
  })

export const overRoofs: Music = {
  pace: 47,
  far: 1.35,
  lines: {
    highest: { group: "violins", level: 0.6, notes: stars(0, 0) },
    higher: { group: "violins", level: 0.55, notes: stars(1, 2.5) },
    high: { group: "violins", level: 0.5, notes: stars(2, 4.5) },
    looksUp: {
      group: "violin",
      level: 0.95,
      breaths: [13, 32.4, 99],
      notes: [
        ...looks(14, "D5:2 A5:5 G5:2 E5:6"),
        ...looks(33, "F5:2 A5:3 D6:3 C6:2 G5:7"),
        ...looks(55, "D5:2 G5:3 Bb5:2 A5:7"),
        ...looks(74, "D5:2 Eb5:3 A5:3 F#5:2 D5:7"),
        ...looks(93, "D5:2 G5:3 Bb5:2 E6:6 D6:2 C6:4 Eb6:6 D6:2 Bb5:3 A5:7"),
        ...looks(143, "D5:2 G5:4 E5:9"),
      ],
    },
    /** The long way down. */
    slate: {
      group: "celli",
      level: 1,
      notes: sing(
        2,
        SKY.map((sky) => `${sky[3]}:${SPAN}`).join(" "),
        [
          [0, 0.1],
          [at(4), 0.22],
          [at(9), 0.28],
          [at(11.5), 0.52],
          [at(13), 0.28],
          [at(17), 0.04],
        ],
        { starts: { bites: 2 }, ends: { lifts: 2.4 }, swell: 0.35 },
      ),
    },
  },
  deep: [
    [2, "G1", 9, [0.03, 0.14, 0.1]],
    [22, "C2", 9, [0.08, 0.18, 0.1]],
    [32, "D1", 9, [0.08, 0.2, 0.12]],
    [52, "G1", 9, [0.08, 0.2, 0.12]],
    [72, "Eb1", 9, [0.1, 0.24, 0.16]],
    [82, "D1", 9, [0.12, 0.24, 0.14]],
    [92, "G1", 9, [0.12, 0.24, 0.18]],
    [102, "C2", 9, [0.18, 0.32, 0.28]],
    [112, "Eb1", 9, [0.28, 0.44, 0.34]],
    [122, "F1", 9, [0.28, 0.3, 0.18]],
    [142, "G1", 9, [0.08, 0.16, 0.08]],
    [162, "G1", 9, [0.06, 0.12, 0.02]],
  ],
  ground: SKY.map((sky, i) => [i ? at(i) + 2 : 0, sky[3]] as const),
}
