import type { Music, Written } from "./written"
import { MAJOR, MINOR, moved, sing, type Way } from "./pen"

/*
 * For the page after the last lord. Each ringer has the same four notes, and stays on the
 * last of them, so that the chord is made of all who came. First they come one by one.
 * Then they come in crowds, and it turns to major. In the end they leave, and the
 * first one says it once more.
 */
const WAY: Way = [
  [0, 0.16],
  [18, 0.24],
  [26, 0.26],
  [42, 0.5],
  [46, 0.56],
  [49, 0.66],
  [58, 1],
  [63, 0.78],
  [70, 0.3],
  [82, 0.05],
]
const WARM = {
  starts: { bites: 0.35 },
  ends: { lifts: 1.8 },
  all: { trembles: 1.1 },
} as const
const half = (much: number): Way => WAY.map(([at, loud]) => [at, loud * much])

/** Here somebody is: a step, a reach, and there they stay for so long. */
const comes = (stays: number) => `D4:1 Eb4:1 A4:2 G4:${stays}`
const comesInMajor = (stays: number) => `D4:1 E4:1 A4:2 G4:${stays}`
/** `steps` above the first of them. */
const ringer = (
  from: number,
  steps: number,
  stays: number,
  way = WAY,
): Written[] => sing(from, moved(comes(stays), steps, MINOR), way, WARM)
const ringerInMajor = (from: number, steps: number, stays: number): Written[] =>
  sing(from, moved(comesInMajor(stays), steps, MAJOR), WAY, WARM)
const OCTAVE = 7

export const allOfThem: Music = {
  pace: 56,
  far: 0.9,
  lines: {
    cello: {
      group: "cello",
      level: 1.1,
      breaths: [0.5, 69],
      notes: [...ringer(0.8, -OCTAVE, 10), ...ringerInMajor(71, -OCTAVE, 7)],
    },
    viola: {
      group: "viola",
      level: 0.95,
      breaths: [6],
      notes: ringer(6.5, 2 - OCTAVE, 7.5),
    },
    violin: {
      group: "violin",
      level: 0.8,
      breaths: [11.6],
      notes: [
        ...ringer(12, 4, 4.5),
        ...sing(38.5, "A4:1.5 B4:1 E5:3 D5:2.5", WAY, WARM),
        ...sing(64.5, "G5:3 F#5:1 E5:2 D5:5 B4:6", half(0.9), WARM),
      ],
    },
    low: {
      group: "celli",
      level: 0.76,
      notes: sing(
        18,
        "Eb2:10 C2:7 F2:4 D2:7 G2:5 E2:4 C2:5.5 D2:4 G2:8",
        half(0.95),
        { starts: { bites: 1.4 }, ends: { lifts: 2 }, swell: 0.22 },
      ),
    },
    celli: {
      group: "celli",
      level: 0.72,
      notes: [
        ...ringer(20, -2 - OCTAVE, 5),
        ...ringer(30.5, -4 - OCTAVE, 3.5),
        ...sing(39, "A2:2 C3:2 D3:3", WAY, WARM),
        ...ringerInMajor(48, -3 - OCTAVE, 5),
        ...sing(57, "E3:3.5 F#3:4 D3:9", WAY, WARM),
      ],
    },
    violas: {
      group: "violas",
      level: 0.7,
      notes: [
        ...ringer(22.5, 2 - OCTAVE, 4),
        ...ringer(33, -2, 1),
        ...sing(39, "C4:3.5 A3:3.5", WAY, WARM),
        ...ringerInMajor(47, -5, 5),
        ...sing(56, "G3:2 C4:4.5 A3:2 B3:6", WAY, WARM),
      ],
    },
    violasHigh: {
      group: "violas",
      level: 0.6,
      notes: [
        ...sing(28, "Eb4:7 C4:4 F#4:7", half(0.8), WARM),
        ...sing(46, "D4:5 G4:5 E4:6.5 D4:4 D4:4", WAY, WARM),
      ],
    },
    seconds: {
      group: "violins",
      level: 0.62,
      notes: [
        ...ringer(25, 0, 5),
        ...sing(35, "G4:1.5 A4:2.5 A4:3 C5:4", WAY, WARM),
        ...ringerInMajor(50, 0, 3),
        ...sing(57, "G4:2 E5:3.5 D5:2 C5:2 B4:6", WAY, WARM),
      ],
    },
    violins: {
      group: "violins",
      level: 0.72,
      notes: [
        ...ringer(28.5, 2, 3),
        // It is light all at once.
        ...sing(
          46,
          "D5:1 E5:1 A5:2 G5:4 F#5:1 G5:1 C6:3 B5:2.5 A5:2 F#5:1 G5:6",
          WAY,
          { ...WARM, all: { trembles: 1.25 } },
        ),
      ],
    },
  },
  deep: [
    [18, "Eb1", 10, [0.02, 0.14, 0.12]],
    [28, "C2", 7, [0.12, 0.2, 0.18]],
    [35, "F1", 4, [0.18, 0.24, 0.22]],
    [39, "D1", 7, [0.24, 0.36, 0.34]],
    [46, "G1", 5, [0.4, 0.5, 0.46]],
    [51, "E1", 4, [0.44, 0.5, 0.46]],
    [55, "C2", 5.5, [0.5, 0.56, 0.5]],
    [60.5, "D1", 4, [0.6, 0.56, 0.4]],
    [64.5, "G1", 10, [0.38, 0.22, 0.03]],
  ],
  ground: [
    [0, "G2"],
    [18, "Eb2"],
    [28, "C2"],
    [35, "F2"],
    [39, "D2"],
    [46, "G2"],
    [55, "C2"],
    [60.5, "D2"],
    [64.5, "G2"],
  ],
}
