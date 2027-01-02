import { along, between, line, ring, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import type { FoeGlass } from "./figure"
import { HURT, isReeling } from "./reeling"
import { lamps } from "./lamps"
import { poses } from "./lumbagoPoses"
import { eyesLook, handLook, lightLook, mouthLook, stirs } from "./lumbagoStirs"

const BRASS = "#e2a03a"
const BRASS_LIGHT = "#fff0a8"
const BRASS_DEEP = "#7c3440"
const SILK = "#0f8a52"
const SILK_LIGHT = "#b4f56e"
const SILK_DEEP = "#0c2466"
const PLUM = "#8a3c98"
const PLUM_LIGHT = "#e8a0e0"
const PLUM_DEEP = "#3c1260"
const BULB = "#ffe48a"

const brass = { deep: BRASS_DEEP, high: BRASS_LIGHT }
const silk = { deep: SILK_DEEP, high: SILK_LIGHT }
const plum = { deep: PLUM_DEEP, high: PLUM_LIGHT }

const INKY = "#1a1030"

const big = (points: readonly number[], by: number) =>
  points.map((value) => value * by)

/** A claw, as such lamps have. */
const foot: Glass = [
  {
    points: big(
      [-9, -14, 4, -20, 16, -12, 24, -4, 22, 2, -8, 2, -13, -5],
      1.35,
    ),
    colors: [BRASS],
    light: 1.05,
    outer: 5,
    painted: {
      ...brass,
      round: 11,
      strokes: [
        line([11, -10, 15, -4, 16, 1], 2.8, { strength: 0.8 }),
        line([20, -10, 24, -4, 26, 1], 2.4, { strength: 0.8 }),
      ],
    },
  },
]

/** One bone of its back: a turned piece of brass with a thorn, and light in the joint. */
const bone = (wide: number): Glass => [
  {
    points: round(0, 2, wide * 0.72, 8),
    colors: [BULB],
    light: 1.7,
    outer: 3,
    painted: { deep: "#ff9a2a", high: "#fffbe0", round: 4 },
  },
  {
    points: [
      -wide * 0.7,
      1,
      -wide,
      -6,
      -wide * 1.9,
      -11,
      -wide * 1.1,
      -17,
      -wide * 0.7,
      -25,
      wide * 0.7,
      -25,
      wide,
      -16,
      wide,
      -7,
      wide * 0.7,
      1,
    ],
    colors: [BRASS],
    light: 1.08,
    outer: 4.6,
    painted: {
      ...brass,
      round: 8,
      strokes: [
        line([-wide, -12, 0, -9, wide, -12], 2.4, { strength: 0.7 }),
        wash([-wide * 0.6, -21, wide * 0.6, -21], 5, 0.45),
      ],
    },
  },
]

/** An arm, or a half of one: it hangs down from its joint. */
const arm = (long: number, wide: number, light = 1.05): Glass => [
  {
    points: limb(
      [0, -3, 0, long * 0.3, 0, long * 0.7, 0, long + 3],
      [wide, wide * 1.15, wide * 0.8, wide],
    ),
    colors: [BRASS],
    light,
    outer: 4.6,
    painted: { ...brass, round: 6 },
  },
]

/** A hand with four fingers, spread out or round something. */
const openHand: Glass = [
  ...[-0.75, -0.28, 0.2, 0.9].map((way, i) => ({
    points: limb(
      [
        0,
        4,
        Math.sin(way) * 13,
        8 + Math.cos(way) * 9,
        Math.sin(way) * 23,
        8 + Math.cos(way) * (i === 3 ? 15 : 21),
      ],
      [4.6, 4.4, 3.6],
    ),
    colors: [BRASS],
    light: 1.12,
    outer: 3.6,
    painted: { ...brass, round: 4 },
  })),
  {
    points: round(0, 6, 10, 10),
    colors: [BRASS],
    light: 1.1,
    outer: 4,
    painted: { ...brass, round: 6 },
  },
]
const fist: Glass = [
  {
    points: [-10, -2, 0, -6, 10, -1, 12, 9, 6, 17, -7, 17, -12, 8],
    colors: [BRASS],
    light: 1.1,
    outer: 4.2,
    painted: {
      ...brass,
      round: 7,
      strokes: [
        line([-4, 5, -3, 10, -4, 16], 2, { strength: 0.7 }),
        line([3, 5, 4, 10, 3, 16], 2, { strength: 0.7 }),
      ],
    },
  },
]

const EYES = {
  at: [
    [-17, 30],
    [16, 30],
  ],
  size: 14.5,
  color: "#ffb42e",
  high: "#fff6c0",
} as const

const lips = (points: readonly number[], width = 4): Glass => [
  {
    points: limb(points, [width * 0.5, width, width * 0.5]),
    colors: ["#3a1430"],
    light: 0.5,
    outer: 0,
    painted: {},
  },
]

/** Its eyes, shut for joy. */
const bliss: Glass = EYES.at.map(([x, y]) => ({
  points: limb(
    [x - 14, y + 5, x - 8, y - 5, x, y - 9, x + 8, y - 5, x + 14, y + 5],
    [2, 4, 5, 4, 2],
  ),
  colors: [INKY],
  light: 0.5,
  outer: 0,
  painted: {},
}))

/** Its mouth, wide open, with a tongue in it. */
const gape = (x: number, y: number, wide: number, high: number): Glass => [
  {
    points: round(x, y, wide, high),
    colors: [INKY],
    light: 0.5,
    outer: 3,
    painted: {
      deep: INKY,
      high: "#4a1c50",
      relief: 0.3,
      strokes: [
        spot(round(x, y + high * 0.62, wide * 0.6, high * 0.34), "#c04a80", {
          strength: 0.9,
        }),
      ],
    },
  },
]

/** Its head is a bulb, lit or out. */
const bulb = (
  color: string,
  deep: string,
  high: string,
  light: number,
): Glass => [
  {
    points: big(
      [
        -21, -4, -35, 13, -34, 35, -18, 50, 2, 54, 23, 48, 35, 31, 33, 11, 19,
        -4,
      ],
      1.28,
    ),
    colors: [color],
    light,
    outer: 5.2,
    painted: {
      deep,
      high,
      round: 23,
      strokes: [
        wash([-32, 5, -2, 10, 30, 5], 18, 0.5),
        // Bags under its eyes. It has been up since the first volume.
        line([-27, 46, -17, 51, -7, 47], 2.2, { strength: 0.5 }),
        line([7, 47, 17, 51, 26, 45], 2.2, { strength: 0.5 }),
      ],
    },
  },
]

const brow = (way: number): Glass => [
  {
    points: limb(
      [-13 * way, 3, 0, -3, 13 * way, 2].map((value) => value),
      [3.4, 5, 2.6],
    ),
    colors: [PLUM],
    light: 1,
    outer: 3.4,
    painted: { ...plum, round: 4 },
  },
]

/** Moths are painted on its shade. They come for the light, and some have stayed. */
const moth = (x: number, y: number, size: number) => {
  const wing = (way: number) => [
    x,
    y,
    x + 12 * size * way,
    y - 9 * size,
    x + 15 * size * way,
    y - 1 * size,
    x + 7 * size * way,
    y + 3 * size,
    x + 8 * size * way,
    y + 9 * size,
    x + 1 * size * way,
    y + 5 * size,
  ]
  return [
    spot(wing(-1), "#fff3a8", { strength: 0.85 }),
    spot(wing(1), "#fff3a8", { strength: 0.85 }),
    line([x, y - 5 * size, x, y + 8 * size], 2.6 * size, { strength: 0.9 }),
  ]
}

/** Old silk, with the light of its own head behind it, or without. */
const silkShade = (light: number, within: string, strength: number): Glass => [
  {
    points: [
      -23, -58, 21, -59, 49, -42, 74, -12, 88, 12, 46, 18, 2, 19, -44, 18, -88,
      12, -74, -12, -49, -42,
    ],
    colors: [SILK],
    light,
    outer: 5.4,
    cut: (x, y) => {
      const lean = x / (1 + Math.max(0, y + 60) * 0.019)
      return lean < -16 ? 0 : lean < 16 ? 1 : 2
    },
    painted: {
      ...silk,
      round: 30,
      hatch: 0.1,
      strokes: [
        wash([-58, 8, 0, 3, 58, 8], 34, strength, within as `#${string}`),
        wash(
          [-30, -26, 0, -32, 30, -26],
          20,
          strength * 0.45,
          within as `#${string}`,
        ),
        ...between(
          [-38, -44, -57, -16, -72, 10],
          [36, -44, 57, -16, 74, 10],
          6,
          (points) => line(points, 2.4, { paint: SILK_DEEP, strength: 0.5 }),
        ),
        ...moth(0, -13, 1),
        ...moth(-47, -8, 0.72),
        ...moth(47, -8, 0.72),
      ],
    },
  },
  {
    points: round(-1, -61, 12, 8),
    colors: [BRASS],
    light: 1.2,
    outer: 4.4,
    painted: { ...brass, round: 6 },
  },
]

/** A standard lamp that has bent over other people's books for too long. */
export const lumbago: FoeGlass = {
  scale: 1,
  tells: true,
  acts: (foe) => (isReeling(foe) ? HURT : foe.attack),
  parts: {
    // Its shade is still up there as well, for a moment: all of the silk in between.
    smear: {
      at: [0, -96],
      light: SILK_LIGHT,
      shine: 0.25,
      glass: [
        {
          points: [
            -92, 0, -66, -44, -40, -104, -25, -190, -18, -252, 0, -262, 18,
            -252, 25, -190, 40, -104, 66, -44, 92, 0, 0, 10,
          ],
          colors: [SILK],
          light: 1.3,
          outer: 0,
          cut: (x, y) => {
            const half = 14 + Math.max(0, y + 250) ** 2 * 0.00016
            return x < -half ? 0 : x < half ? 1 : 2
          },
          painted: {
            ...silk,
            round: 16,
            strokes: between(
              [-22, -236, -34, -110, -78, -6],
              [22, -236, 34, -110, 78, -6],
              6,
              (points) => line(points, 5, { paint: SILK_LIGHT, strength: 0.7 }),
            ),
          },
        },
      ],
    },
    cord: {
      at: [-30, -9],
      late: 0.55,
      bends: [Math.PI + 0.25, Math.PI - 0.2, Math.PI + 0.1, Math.PI + 0.35],
      glass: [
        {
          points: limb([-2, 0, 20, 0, 44, 0, 66, 0], [3.4]),
          colors: [PLUM],
          outer: 3.6,
          painted: plum,
        },
        {
          points: [62, -10, 78, -9, 84, 0, 78, 9, 62, 10],
          colors: [BRASS],
          light: 1.1,
          outer: 4.2,
          painted: { ...brass, round: 6 },
        },
      ],
    },
    farFoot: { at: [-38, 0], glass: foot },
    nearFoot: { at: [12, 0], glass: foot },
    pole: { at: [-8, -14] },
    // It slides into the lower one, as such lamps do.
    mast: {
      on: "pole",
      glass: [
        {
          points: limb([0, -46, 0, -74, 0, -104], [6.4, 6, 7]),
          colors: [BRASS],
          light: 1.1,
          outer: 4.8,
          painted: { ...brass, round: 6 },
        },
      ],
    },
    stand: {
      on: "pole",
      glass: [
        {
          points: limb([0, 4, 0, -24, 0, -50, 0, -56], [12, 9, 9.5, 13]),
          colors: [BRASS],
          light: 1.05,
          outer: 5,
          painted: {
            ...brass,
            round: 9,
            strokes: [
              line([-10, -18, 0, -15, 10, -18], 2.8, { strength: 0.7 }),
              line([-10, -46, 0, -43, 10, -46], 2.8, { strength: 0.7 }),
            ],
          },
        },
        {
          points: round(0, 2, 32, 12),
          colors: [BRASS],
          light: 1.1,
          outer: 5.2,
          painted: { ...brass, round: 11 },
        },
      ],
    },
    hip: {
      on: "mast",
      at: [0, -100],
      glass: [
        {
          points: [
            -9, 6, -21, -4, -23, -17, -13, -29, 13, -29, 23, -17, 21, -4, 9, 6,
          ],
          colors: [BRASS],
          light: 1.1,
          outer: 5,
          painted: {
            ...brass,
            round: 12,
            strokes: [
              line([-22, -12, 0, -7, 22, -12], 3, { strength: 0.7 }),
              line([-20, -18, 0, -14, 20, -18], 2.2, { strength: 0.5 }),
            ],
          },
        },
      ],
    },
    v1: { on: "hip", at: [0, -29], glass: bone(16) },
    v2: { on: "v1", at: [0, -26], glass: bone(15) },
    v3: { on: "v2", at: [0, -26], glass: bone(14.5) },
    v4: { on: "v3", at: [0, -26], glass: bone(14) },
    // The hand that holds the small of its back.
    farUpper: {
      on: "v4",
      at: [-10, -14],
      isBehind: true,
      late: 0.08,
      glass: arm(52, 6.6, 0.92),
    },
    farLower: {
      on: "farUpper",
      at: [0, 52],
      late: 0.14,
      glass: arm(50, 5.8, 0.95),
    },
    farHand: {
      on: "farLower",
      at: [0, 50],
      late: 0.2,
      looks: { idle: fist, windup: openHand, strike: openHand, rest: openHand },
      wears: handLook,
    },
    // A shawl against draughts, over the worst of it.
    shawl: {
      on: "v4",
      at: [0, -2],
      late: 0.16,
      hops: 0.15,
      glass: [
        {
          points: [
            -12, -42, 12, -43, 27, -20, 36, 17, 22, 14, 14, 30, 0, 18, -15, 33,
            -24, 18, -41, 24, -32, -14,
          ],
          colors: [PLUM],
          light: 1.12,
          painted: {
            ...plum,
            round: 20,
            hatch: 0.12,
            strokes: [
              ...between(
                [-9, -36, -22, -10, -33, 16],
                [10, -36, 18, -10, 27, 10],
                5,
                (points) => line(points, 3, { strength: 0.6 }),
              ),
              line([-36, 8, -14, 15, 4, 8, 30, 5], 3, {
                paint: PLUM_LIGHT,
                strength: 0.7,
              }),
            ],
          },
        },
      ],
    },
    // And it leans on a stick, which is a page turner.
    nearUpper: { on: "v4", at: [8, -10], late: 0.08, glass: arm(52, 7) },
    nearLower: {
      on: "nearUpper",
      at: [0, 52],
      late: 0.14,
      glass: arm(50, 6.2),
    },
    cane: {
      on: "nearLower",
      at: [0, 52],
      late: 0.2,
      glass: [
        {
          points: limb(
            [-15, -2, -12, -13, -2, -17, 7, -11, 7, 10, 5, 70, 4, 130],
            [4.6, 5, 5.2, 5.2, 5, 4.6, 4],
          ),
          colors: [PLUM],
          light: 1.1,
          outer: 4.6,
          painted: {
            ...plum,
            strokes: [spot(ring(4, 127, 5, 5), BRASS)],
          },
        },
      ],
    },
    nearHand: { on: "nearLower", at: [0, 48], glass: fist },
    v5: { on: "v4", at: [0, -26], glass: bone(13) },
    neck: { on: "v5", at: [0, -28] },
    bulb: {
      on: "neck",
      nods: 0.1,
      looks: {
        idle: bulb(BULB, "#e89a4a", "#fffdf0", 1.5),
        windup: bulb("#fff0a0", "#ffae3a", "#ffffff", 1.9),
        strike: bulb("#5a4a9a", "#1c1048", "#a8a0f0", 0.9),
        rest: bulb("#8a74a8", "#3a2060", "#d8c8f4", 1),
      },
      wears: lightLook,
    },
    maw: {
      on: "bulb",
      isLost: true,
      looks: {
        idle: lips([-13, 57, 0, 54, 12, 57]),
        teeth: lips([-15, 56, -6, 53, 2, 57, 9, 53, 16, 56], 6),
        oh: gape(0, 57, 7, 8),
        yawn: gape(0, 54, 17, 15),
        ow: lips([-14, 59, 0, 52, 14, 59], 7),
      },
      wears: mouthLook,
    },
    eyes: {
      on: "bulb",
      blinks: true,
      looks: {
        idle: lamps(EYES, "tired"),
        wide: lamps(EYES, "wide"),
        strained: lamps(EYES, "angry"),
        bliss,
        shut: lamps(EYES, "shut"),
        dazed: lamps(EYES, "dazed"),
      },
      wears: eyesLook,
    },
    browNear: { on: "bulb", isLost: true, at: [-18, 14], glass: brow(-1) },
    browFar: { on: "bulb", isLost: true, at: [18, 14], glass: brow(1) },
    shade: {
      on: "neck",
      at: [0, -12],
      late: 0.12,
      hops: 0.3,
      looks: {
        idle: silkShade(1, "#fff0a0", 0.6),
        windup: silkShade(1.25, "#fff6b0", 0.95),
        strike: silkShade(0.72, "#1c2a70", 0.4),
        rest: silkShade(0.8, "#1c2a70", 0.3),
      },
      wears: lightLook,
    },
    // Tassels: small panes, and here alone.
    fringe: {
      on: "shade",
      at: [0, 13],
      late: 0.16,
      glass: along([-84, -1, 0, 5, 84, -1], 11, (x, y, _, i) => ({
        points: [
          x - 8,
          y - 5,
          x + 8,
          y - 5,
          x + 6.5,
          y + 11 + (i % 2) * 4,
          x,
          y + 19 + (i % 2) * 4,
          x - 6.5,
          y + 11 + (i % 2) * 4,
        ],
        colors: [i % 2 ? "#ffd458" : "#e8a040"],
        light: 1.2,
        outer: 3.4,
        painted: { ...brass, round: 5 },
      })),
    },
  },
  poses,
  stirs,
  glow: { color: "#ffcf6a", floor: "#ffdc8a" },
  splinters: [SILK, SILK_LIGHT, BRASS, PLUM, BULB],
}
