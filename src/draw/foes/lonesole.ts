import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const LEATHER = "#3f9a4e"
const LEATHER_LIGHT = "#c4ec62"
const LEATHER_DEEP = "#0e3a4c"
const TAN = "#d98a34"
const TAN_LIGHT = "#ffdf86"
const TAN_DEEP = "#6a2440"
const LACE = "#f2dcae"
const LACE_DEEP = "#8a5468"
const TONGUE = "#c0608e"
const NIGHT = "#150a28"
const STITCH = "#ffd98a"

/** Two holes that it has worn into itself, with somebody in them. */
const EYES = {
  at: [
    [-2, -86],
    [32, -80],
  ],
  size: [12, 11],
  color: "#ffc02e",
  high: "#fff6b8",
  dark: NIGHT,
} as const

/** The thread that holds it together, for now. */
const stitches = (points: readonly number[], count: number): Stroke[] =>
  along(points, count, (x, y, way) => {
    const [a, b] = [Math.cos(way) * 3.4, Math.sin(way) * 3.4]
    return line([x - a, y - b, x + a, y + b], 2.6, {
      width: [2.6],
      paint: STITCH,
    })
  })

/** The nails that come out of its sole. They look like teeth, and it knows. */
const nails: Shape[] = [62, 82, 102, 122].map((x) => ({
  points: [x - 8, -6, x + 8, -6, x, -27],
  colors: ["#cfd6ee"],
  isSharp: true,
  light: 1.25,
  outer: 3.6,
  painted: { deep: "#5a5a9a", high: "#fff8dc", round: 5 },
}))

const sole: Glass = [
  ...nails,
  {
    points: [
      -8, -10, 134, -10, 142, 0, 138, 9, 60, 9, 40, 8, 38, 16, -10, 16, -12, 2,
    ],
    colors: [TAN],
    isSharp: true,
    outer: 5.5,
    painted: {
      deep: TAN_DEEP,
      high: TAN_LIGHT,
      round: 8,
      grain: 0,
      strokes: [
        line([-6, 1, 40, 2, 90, 0, 136, 1], 2.4, { strength: 0.6 }),
        line([2, 9, 20, 10, 34, 9], 2, { strength: 0.5 }),
      ],
    },
  },
]

const lace = (y: number): Shape => ({
  points: [-6, y - 5, 14, y - 1, 34, y + 3, 33, y + 11, 13, y + 7, -7, y + 3],
  colors: [LACE],
  light: 1.45,
  outer: 3.4,
  painted: { deep: LACE_DEEP, high: "#fffbe0", round: 5, relief: 0.6 },
})

const loop = (way: 1 | -1): Shape => ({
  points: [0, 2, way * 14, -16, way * 34, -14, way * 30, 2, way * 12, 6],
  colors: [LACE],
  light: 1.4,
  outer: 4.4,
  painted: {
    deep: LACE_DEEP,
    high: "#fffbe0",
    round: 7,
    strokes: [spot(round(way * 21, -6, 7, 4), "ink", { strength: 0.75 })],
  },
})

/** The boot of a giant, which has lost the other one and walks about until it is found. */
export const lonesole: FoeGlass = {
  scale: 1.07,
  gives: 0.5,
  parts: {
    boot: { at: [-8, -4] },
    // It hangs out of the top when there is nothing left to say.
    tongue: {
      on: "boot",
      at: [6, -128],
      late: 0.35,
      bends: [-1.5, -1.3, -0.9, -0.5],
      glass: [
        {
          points: [0, -14, 18, -17, 32, -15, 38, 0, 32, 15, 18, 17, 0, 14],
          colors: [TONGUE],
          outer: 5,
          painted: {
            deep: "#5a1c5e",
            high: "#ffb4b0",
            round: 11,
            strokes: [line([3, 0, 16, 1, 32, 0], 3, { strength: 0.7 })],
          },
        },
      ],
    },
    gullet: {
      on: "boot",
      at: [-40, -22],
      glass: [
        {
          points: [0, -10, 110, -14, 112, 4, 100, 16, 0, 12],
          colors: [NIGHT],
          light: 0.5,
          painted: {},
        },
      ],
    },
    sole: { on: "boot", at: [-56, -16], glass: sole },
    upper: {
      on: "boot",
      glass: [
        {
          points: [
            -42, -132, -10, -136, 26, -132, 34, -108, 48, -84, 70, -68, 82, -46,
            80, -26, 20, -24, -60, -24, -63, -46, -50, -78,
          ],
          colors: [LEATHER],
          light: 1.16,
          outer: 6,
          inner: 3,
          cut: alongLines([-70, -62, -34, -66, -14, -48, -10, -16]),
          painted: {
            deep: LEATHER_DEEP,
            high: LEATHER_LIGHT,
            round: 34,
            hatch: 0.12,
            strokes: [
              // Where it has been bent, ten thousand times.
              ...between(
                [-50, -98, -34, -92, -22, -96],
                [-52, -78, -36, -74, -24, -78],
                3,
                (points) => line(points, 3, { strength: 0.7 }),
              ),
              line([18, -58, 34, -52, 44, -40], 3, { strength: 0.7 }),
              line([8, -48, 24, -44, 34, -34], 2.6, { strength: 0.6 }),
              ...stitches([-66, -70, -36, -74, -7, -52, -3, -26], 9),
              // The cuff throws its shadow on it.
              wash([-44, -128, 0, -128, 30, -126], 12, 0.5),
            ],
          },
        },
        // A toe cap that was polished once.
        {
          points: [70, -69, 84, -48, 83, -25, 58, -24, 60, -48],
          colors: [TAN],
          light: 1.1,
          outer: 4.6,
          painted: {
            deep: TAN_DEEP,
            high: TAN_LIGHT,
            round: 16,
            hatch: 0.1,
            strokes: stitches([70, -62, 65, -46, 64, -28], 4),
          },
        },
        lace(-122),
        lace(-108),
      ],
    },
    cuff: {
      on: "boot",
      at: [-8, -132],
      glass: [
        {
          points: [
            -42, -11, 0, -13, 40, -11, 43, 0, 40, 9, 0, 11, -42, 9, -45, 0,
          ],
          colors: [TAN],
          outer: 5,
          painted: {
            deep: TAN_DEEP,
            high: TAN_LIGHT,
            round: 9,
            strokes: between([-34, -9, -36, 8], [36, -9, 38, 8], 7, (points) =>
              line(points, 2.4, { width: [2.4], strength: 0.55 }),
            ),
          },
        },
      ],
    },
    // The bow that somebody has tied, and never got a foot into again.
    bow: {
      on: "boot",
      at: [6, -122],
      late: 0.15,
      glass: [
        loop(-1),
        loop(1),
        {
          points: round(0, 0, 7),
          colors: [LACE],
          light: 1.4,
          outer: 3.6,
          painted: { deep: LACE_DEEP, high: "#fffbe0" },
        },
      ],
    },
    eyes: {
      on: "boot",
      blinks: true,
      looks: {
        idle: lamps(EYES, "calm"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "tired"),
        "idle dropped": lamps(EYES, "wide"),
        "rest dropped": lamps(EYES, "dazed"),
      },
    },
  },
  poses: {
    idle: { pose: { tongue: { wide: -1 }, gullet: { tall: -0.6 } } },
    // Its toe goes up, and up, and there is a mouth under it. Its heel stays down.
    windup: {
      pose: {
        boot: { turn: -0.2, x: 4, y: -13 },
        sole: { turn: 0.17, y: 4 },
        gullet: { turn: 0.12, tall: 1.1 },
        tongue: { wide: -1 },
        eyes: { y: -4, wide: 0.1, tall: 0.1 },
      },
      steps: 44,
      ease: creep,
    },
    // All of its weight is in its sole.
    strike: {
      pose: {
        boot: { tall: 0.02 },
        gullet: { tall: -0.7 },
        tongue: { wide: -1 },
      },
      steps: 8,
    },
    rest: {
      pose: {
        boot: { tall: -0.15, wide: 0.05 },
        upper: { turn: -0.04 },
        gullet: { tall: 0.1 },
        tongue: { wide: 0.1 },
        eyes: { y: 8 },
      },
      steps: 5,
      ease: easeOut,
    },
    "idle dropped": {
      pose: { boot: { turn: 0.2, tall: 0.05 }, tongue: { wide: 0.1 } },
      steps: 6,
    },
    "rest dropped": {
      pose: {
        boot: { tall: -0.2, wide: 0.06 },
        gullet: { tall: 0.2 },
        tongue: { wide: 0.1 },
        eyes: { y: 10 },
      },
      steps: 8,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, down }) {
    const pant = mood === "rest" ? Math.sin(moodSteps * 0.14) : 0
    /** It taps its toe, twice, as it has been waiting for so long. */
    const beat = (time * 0.02) % Math.PI
    const taps =
      mood === "idle" && beat < 1.2 ? Math.abs(Math.sin(beat * 5.2)) : 0
    /** On its way up its toe leads, and on its way down its heel does. */
    const leans =
      mood === "strike" ? Math.max(-0.2, Math.min(0.12, down * 0.01)) : 0
    return {
      boot: { turn: leans - taps * 0.07, y: -taps * 2, tall: pant * 0.02 },
      sole: { turn: pant * 0.02 },
      gullet: { tall: taps * 0.3 },
      tongue: { wide: pant * 0.08 },
    }
  },
  glow: { color: "#4a8a3a", floor: "#c8b04a" },
  splinters: [LEATHER, LEATHER_LIGHT, TAN, TONGUE, LACE],
}
