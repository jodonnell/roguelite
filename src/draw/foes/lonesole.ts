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
import { creep, easeOut, overshoot } from "../pose"
import type { Foe } from "@/src/sim/foes/foe"
import { REST, WINDUP } from "@/src/sim/foes/lonesole"
import type { FoeGlass } from "./figure"
import { isWincing } from "./flinch"
import { lamps } from "./lamps"
import { stirLonesole } from "./lonesoleStirs"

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
    [56, -62],
    [92, -55],
  ],
  size: [14.5, 13],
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
const nails: Shape[] = [46, 66, 86, 105, 123].map((x, i) => ({
  points: [x - 9, -5, x + 9, -5, x - 2, -28 - i * 3],
  colors: ["#dfe2ea"],
  isSharp: true,
  light: 1.35,
  outer: 3.4,
  painted: { deep: "#6a5a9a", high: "#fff8dc", round: 5 },
}))

const sole: Glass = [
  ...nails,
  {
    points: [
      -8, -10, 134, -11, 145, -2, 140, 9, 60, 9, 42, 8, 39, 17, -10, 17, -13, 2,
    ],
    colors: [TAN],
    isSharp: true,
    outer: 5,
    painted: {
      deep: TAN_DEEP,
      high: TAN_LIGHT,
      round: 8,
      grain: 0,
      strokes: [
        line([-6, 0, 40, 1, 90, -1, 138, 0], 2.2, { strength: 0.55 }),
        line([2, 9, 20, 10, 34, 9], 2, { strength: 0.5 }),
        ...stitches([6, -5, 70, -5, 130, -6], 13),
      ],
    },
  },
]

/** What is in its mouth: nobody, and a good deal of dark. Its corner is at its heel. */
const gullet: Glass = [
  {
    points: [0, 2, 50, -32, 108, -62, 100, -34, 98, 0, 104, 22, 50, 12],
    colors: ["#2a0e40"],
    light: 0.6,
    outer: 0,
    painted: {
      deep: NIGHT,
      high: "#3c1450",
      round: 24,
      relief: 0.1,
      strokes: between(
        [40, -22, 47, -6, 42, 10],
        [94, -50, 88, -16, 92, 16],
        4,
        (points) => line(points, 4, { strength: 0.8, paint: NIGHT }),
      ),
    },
  },
]

const lace = (y: number): Shape => ({
  points: [0, y - 5, 20, y - 1, 41, y + 4, 40, y + 12, 19, y + 7, -1, y + 3],
  colors: [LACE],
  light: 1.45,
  outer: 3,
  painted: { deep: LACE_DEEP, high: "#fffbe0", round: 5, relief: 0.6 },
})

/** One ear of its bow. It hears with them, more or less. */
const loop = (way: 1 | -1): Glass => [
  {
    points: [
      0,
      3,
      way * 12,
      -15,
      way * 32,
      -19,
      way * 41,
      -7,
      way * 31,
      5,
      way * 13,
      8,
    ],
    colors: [LACE],
    light: 1.4,
    outer: 4,
    painted: {
      deep: LACE_DEEP,
      high: "#fffbe0",
      round: 7,
      strokes: [
        spot(round(way * 26, -7, 8, 4.4), "ink", { strength: 0.75 }),
        line([way * 3, 1, way * 9, -3, way * 15, -5], 2, { strength: 0.6 }),
      ],
    },
  },
]

const laceEnd = (length: number): Glass => [
  {
    points: [0, -4, length - 9, -4, length - 9, 4, 0, 4],
    colors: [LACE],
    isSharp: true,
    light: 1.35,
    outer: 3,
    painted: { deep: LACE_DEEP, high: "#fffbe0", round: 4 },
  },
  {
    points: [length - 11, -5, length, -4, length, 4, length - 11, 5],
    colors: [TAN],
    isSharp: true,
    light: 1.2,
    outer: 3,
    painted: { deep: TAN_DEEP, high: TAN_LIGHT, round: 4 },
  },
]

/** A lid of worn leather over each eye. It thinks with them. */
const lid = (size: number): Glass => [
  {
    points: [-size, 7, -size * 0.8, -6, 0, -13, size * 0.82, -6, size, 7, 0, 3],
    colors: [LEATHER],
    light: 0.95,
    outer: 3.6,
    painted: {
      deep: LEATHER_DEEP,
      high: LEATHER_LIGHT,
      round: 9,
      strokes: [line([-size * 0.7, 1, 0, -5, size * 0.7, 1], 2)],
    },
  },
]

/** One brush of its own glass, torn at its end: what is left of it where it just was. */
const smear = (points: readonly number[], long: number): Shape => ({
  points,
  colors: [LEATHER, LEATHER_LIGHT, TAN],
  light: 1.05,
  outer: 0,
  inner: 0,
  cut: (x) => (x < -14 ? 0 : x < 30 ? 1 : x < 52 ? 0 : 2),
  painted: {
    high: LEATHER_LIGHT,
    relief: 0.2,
    round: 12,
    strokes: [-52, -34, -12, 8, 28, 46, 64].map((x, i) =>
      line([x, 2, x + 2, long * 0.4, x, long * (0.66 + (i % 3) * 0.1)], 6, {
        paint: i % 2 ? TAN_LIGHT : LEATHER_DEEP,
        strength: 0.55,
        soft: 2.4,
      }),
    ),
  },
})

/** Below its sole, as it goes up. */
const trail: Glass = [
  smear(
    [
      -62, 0, 78, 0, 74, 40, 62, 78, 48, 62, 34, 96, 16, 118, 0, 88, -18, 108,
      -36, 72, -50, 58,
    ],
    110,
  ),
]
/** And over all of it, as it comes down: high over its cuff, and low over its toe. */
const wake: Glass = [
  smear(
    [
      -56, 0, 80, 0, 76, 16, 62, 34, 46, 30, 34, 84, 20, 124, 4, 96, -14, 138,
      -34, 104, -48, 112, -56, 60,
    ],
    120,
  ),
]

/** All of its light goes into its sole before that comes down. */
const blaze: Glass = [
  {
    points: [-4, -5, 130, -6, 138, 0, 134, 6, 40, 6, 36, 13, -6, 13, -8, 2],
    colors: ["#ffe68a"],
    light: 1.7,
    outer: 0,
    painted: { deep: "#ffb84a", high: "#fffbe0", round: 6, relief: 0.5 },
  },
]

const HIDDEN = { wide: -1, tall: -1 } as const
/** What isn't seen of it most of the time. */
const shut = {
  tongue: HIDDEN,
  gullet: { tall: -0.96 },
  trail: HIDDEN,
  wake: HIDDEN,
  blaze: HIDDEN,
} as const

/** First it is startled, and then it means it. */
const faceOf = (foe: Foe): string => {
  const { mood, moodSteps, attack, isAsleep } = foe
  if (isAsleep) return "rest"
  if (isWincing(foe) && mood !== "strike") return "hurt"
  if (attack === "dropped") return mood === "idle" ? "startled" : "dazed"
  return mood === "windup" && !attack && moodSteps < WINDUP.rocks + 9
    ? "startled"
    : mood
}

/** The boot of a giant, which has lost the other one and walks about until it is found. */
export const lonesole: FoeGlass = {
  scale: 1.41,
  gives: 0.5,
  tells: true,
  grimaces: true,
  parts: {
    // Where it was as it leaps, and where it was as it comes down.
    trail: {
      at: [0, -60],
      glass: trail,
      light: LEATHER_LIGHT,
      shine: 0,
      isLost: true,
    },
    wake: {
      at: [0, -36],
      glass: wake,
      light: LEATHER_LIGHT,
      shine: 0,
      isLost: true,
    },
    // All of it turns about its heel.
    boot: { at: [-56, -2] },
    gullet: { on: "boot", at: [10, -18], glass: gullet, isLost: true },
    sole: { on: "boot", at: [-6, -15], glass: sole },
    blaze: {
      on: "sole",
      glass: blaze,
      light: "#ffd45a",
      shine: 0.7,
      isLost: true,
    },
    // And its foot is the upper jaw.
    foot: {
      on: "boot",
      at: [-8, -24],
      glass: [
        {
          points: [
            -3, 0, -7, -24, -1, -50, 20, -66, 52, -73, 86, -68, 110, -58, 130,
            -45, 142, -22, 139, 0, 78, 2,
          ],
          colors: [LEATHER],
          light: 1.16,
          outer: 5.4,
          inner: 3,
          cut: alongLines([-12, -38, 24, -42, 44, -24, 48, 8]),
          painted: {
            deep: LEATHER_DEEP,
            high: LEATHER_LIGHT,
            round: 30,
            hatch: 0.12,
            strokes: [
              // Where it has been bent, ten thousand times.
              ...between(
                [72, -30, 88, -28, 100, -16],
                [62, -22, 76, -18, 86, -6],
                3,
                (points) => line(points, 2.8, { strength: 0.6 }),
              ),
              ...stitches([-6, -45, 26, -49, 50, -27, 54, -2], 9),
              // What its eyes have worn into it.
              wash([44, -42, 62, -38, 88, -34, 104, -36], 9, 0.35),
            ],
          },
        },
        // A toe cap that was polished once.
        {
          points: [129, -46, 144, -24, 142, 1, 112, 2, 113, -26],
          colors: [TAN],
          light: 1.1,
          outer: 4.4,
          painted: {
            deep: TAN_DEEP,
            high: TAN_LIGHT,
            round: 16,
            hatch: 0.1,
            strokes: [
              ...stitches([126, -38, 119, -22, 118, -2], 4),
              line([124, -12, 132, -16, 138, -14], 2, { strength: 0.5 }),
            ],
          },
        },
      ],
    },
    // It comes out of the foot, and folds together like a bellows.
    shaft: {
      on: "foot",
      at: [46, -50],
      isBehind: true,
      late: 0.06,
      glass: [
        {
          points: [
            -40, 20, -47, -10, -43, -40, -39, -76, 0, -80, 36, -76, 39, -44, 46,
            -14, 42, 16, 0, 24,
          ],
          colors: [LEATHER],
          light: 1.12,
          outer: 5.4,
          painted: {
            deep: LEATHER_DEEP,
            high: LEATHER_LIGHT,
            round: 30,
            hatch: 0.12,
            strokes: [
              ...between(
                [-44, -50, -26, -45, -10, -49],
                [-46, -18, -24, -12, -8, -17],
                4,
                (points) => line(points, 3, { strength: 0.7 }),
              ),
              // The cuff throws its shadow on it, and it throws one on the foot.
              wash([-36, -68, 0, -66, 34, -68], 12, 0.5),
              wash([-42, -8, 0, -14, 42, -10], 12, 0.45),
            ],
          },
        },
        lace(-52),
        lace(-37),
        lace(-22),
      ],
    },
    // It hangs out of the top when there is nothing left to say.
    tongue: {
      on: "shaft",
      at: [4, -72],
      isBehind: true,
      late: 0.3,
      glass: [
        {
          points: [
            -17, 8, -17, -18, -2, -34, 24, -37, 50, -29, 66, -8, 67, 16, 54, 28,
            40, 18, 38, -2, 28, -10, 16, -6, 15, 8,
          ],
          colors: [TONGUE],
          light: 1.1,
          outer: 5,
          painted: {
            deep: "#5a1c5e",
            high: "#ffb4b0",
            round: 15,
            strokes: [
              line([0, -8, 8, -20, 28, -23, 46, -14, 53, 4, 54, 16], 3.4, {
                strength: 0.7,
              }),
            ],
          },
        },
      ],
    },
    // By this somebody pulled it on, every morning.
    strap: {
      on: "shaft",
      at: [-38, -66],
      isBehind: true,
      late: 0.3,
      points: 2.6,
      glass: [
        {
          points: [6, -8, -8, -11, -16, 0, -14, 14, -3, 18, 8, 10],
          colors: [TAN],
          outer: 4,
          painted: {
            deep: TAN_DEEP,
            high: TAN_LIGHT,
            round: 7,
            strokes: [spot(round(-4, 3, 5, 6.5), "ink", { strength: 0.85 })],
          },
        },
      ],
    },
    cuff: {
      on: "shaft",
      at: [0, -72],
      glass: [
        {
          points: [
            -44, -11, 0, -14, 41, -11, 45, 0, 41, 10, 0, 12, -43, 10, -47, 0,
          ],
          colors: [TAN],
          outer: 5,
          painted: {
            deep: TAN_DEEP,
            high: TAN_LIGHT,
            round: 9,
            strokes: between([-36, -9, -38, 9], [36, -9, 38, 9], 7, (points) =>
              line(points, 2.4, { width: [2.4], strength: 0.55 }),
            ),
          },
        },
      ],
    },
    // The bow that somebody has tied, and never got a foot into again.
    endBack: {
      on: "shaft",
      at: [16, -50],
      late: 0.4,
      bends: [1.9, 1.7, 1.5],
      glass: laceEnd(34),
    },
    endFront: {
      on: "shaft",
      at: [20, -50],
      late: 0.5,
      bends: [0.9, 1.2, 1.5],
      glass: laceEnd(40),
    },
    loopBack: {
      on: "shaft",
      at: [16, -52],
      late: 0.25,
      points: -2.6,
      glass: loop(-1),
    },
    loopFront: {
      on: "shaft",
      at: [20, -52],
      late: 0.3,
      points: -0.5,
      glass: loop(1),
    },
    knot: {
      on: "shaft",
      at: [18, -51],
      glass: [
        {
          points: round(0, 0, 8),
          colors: [LACE],
          light: 1.4,
          outer: 3.6,
          painted: { deep: LACE_DEEP, high: "#fffbe0" },
        },
      ],
    },
    eyes: {
      on: "foot",
      blinks: true,
      gazes: 6,
      wears: faceOf,
      looks: {
        idle: lamps(EYES, "calm"),
        startled: lamps(EYES, "wide"),
        windup: lamps(EYES, "angry"),
        strike: lamps(EYES, "angry"),
        rest: lamps(EYES, "tired"),
        dazed: lamps(EYES, "dazed"),
        hurt: lamps(EYES, "shut"),
      },
    },
    lidBack: { on: "foot", at: [56, -73], glass: lid(21) },
    lidFront: { on: "foot", at: [93, -65], glass: lid(19) },
  },
  poses: {
    idle: { pose: shut, steps: 16 },
    // 1. What was that? All that hangs on it goes up.
    windup: {
      pose: {
        ...shut,
        shaft: { tall: 0.16, turn: -0.05 },
        loopBack: { turn: 0.75 },
        loopFront: { turn: -0.8 },
        lidBack: { y: -9 },
        lidFront: { y: -9 },
        eyes: { wide: 0.02, tall: 0.02 },
      },
      steps: 6,
      ease: overshoot,
      next: [
        // 2. Back onto its heel, with its toe going up, and up.
        {
          after: WINDUP.rocks,
          pose: {
            ...shut,
            boot: { turn: -0.42, x: 30 },
            foot: { turn: -0.3 },
            sole: { turn: 0.06 },
            gullet: { turn: -0.12, tall: -0.3 },
            shaft: { turn: 0.72, tall: 0.02 },
            loopBack: { turn: 0.3 },
            loopFront: { turn: -0.3 },
            lidBack: { turn: 0.25 },
            lidFront: { turn: -0.1 },
          },
          steps: 24,
          ease: easeOut,
        },
        // 3. There is a mouth under it, as wide as it gets.
        {
          after: WINDUP.gapes,
          pose: {
            ...shut,
            boot: { turn: -0.46, x: 36 },
            foot: { turn: -0.6 },
            sole: { turn: 0.14 },
            gullet: { turn: -0.3, tall: 0.15 },
            shaft: { turn: 0.98, tall: 0.1 },
            loopBack: { turn: 0.5 },
            loopFront: { turn: -0.6 },
            lidBack: { turn: 0.3, y: -3 },
            lidFront: { turn: 0.2, y: -2 },
          },
          steps: 20,
          ease: creep,
        },
        // 4. Clap. It crouches, and all of it is in its heel.
        {
          after: WINDUP.claps,
          pose: {
            ...shut,
            boot: { turn: 0.02, x: -4 },
            shaft: { turn: -0.12, tall: -0.5, wide: 0.13 },
            cuff: { tall: 0.6 },
            loopBack: { turn: -0.5 },
            loopFront: { turn: 0.5 },
            lidBack: { turn: 0.4, y: 7 },
            lidFront: { turn: 0.25, y: 7 },
            all: { tall: -0.2, wide: 0.06 },
          },
          steps: 5,
          ease: easeOut,
        },
      ],
    },
    // All of its weight is in its sole.
    strike: {
      pose: {
        ...shut,
        shaft: { tall: 0.03 },
        lidBack: { turn: 0.4, y: 3 },
        lidFront: { turn: 0.25, y: 3 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        ...shut,
        shaft: { turn: 0.16, tall: -0.55, wide: 0.16 },
        cuff: { tall: 0.5 },
        loopBack: { turn: -0.7 },
        loopFront: { turn: 0.8 },
        lidBack: { y: 9 },
        lidFront: { y: 9 },
        all: { tall: -0.14 },
      },
      steps: 3,
      next: [
        {
          after: 8,
          pose: {
            ...shut,
            tongue: {},
            shaft: { turn: 0.1, tall: -0.2, wide: 0.05 },
            loopBack: { turn: -0.6 },
            loopFront: { turn: 0.7 },
            lidBack: { y: 7, turn: -0.2 },
            lidFront: { y: 7, turn: 0.25 },
          },
          steps: 12,
          ease: easeOut,
        },
        // It has got it off. It pulls itself together.
        {
          after: REST.tears - 4,
          pose: {
            ...shut,
            shaft: { tall: -0.08 },
            lidBack: { y: 3 },
            lidFront: { y: 3 },
          },
          steps: 10,
          ease: easeOut,
        },
      ],
    },
    "idle dropped": {
      pose: {
        ...shut,
        tongue: {},
        boot: { turn: 0.2 },
        shaft: { turn: -0.3 },
        lidBack: { y: -8 },
        lidFront: { y: -8 },
      },
      steps: 6,
    },
    "rest dropped": {
      pose: {
        ...shut,
        tongue: {},
        shaft: { turn: 0.3, tall: -0.4, wide: 0.12 },
        loopBack: { turn: -0.8 },
        loopFront: { turn: 0.9 },
        lidBack: { turn: -0.25, y: 3 },
        lidFront: { turn: 0.3, y: 3 },
      },
      steps: 8,
      ease: easeOut,
    },
  },
  stirs: stirLonesole,
  glow: { color: "#4a8a3a", floor: "#c8b04a" },
  splinters: [LEATHER, LEATHER_LIGHT, TAN, TONGUE, LACE],
}
