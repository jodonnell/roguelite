import {
  along,
  alongLines,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { flipped, limb, soften } from "../glass/shapes"
import { broth, cloche, plate, pudding, trayGlass } from "../shots/dishes"

/*
 * All that the Butlerfly is cut from: a tailcoat of plum, wings of a swallowtail, silver
 * and linen. One unit is one pixel of a room.
 */

export type Picture = Glass

const WING = "#f0d23c"
const WING_LIGHT = "#ffe884"
const HEM = "#5a3ca8"
export const PLUM = "#6a48b4"
const PLUM_DEEP = "#241058"
const PLUM_HIGH = "#d8c4ff"
export const LINEN = "#fff6e4"
export const BOW = "#f08a78"
const FACE = "#ffd0a4"
const NIGHT = "#1a0a2c"
const SILVER = "#a9bbee"
const GOLD = "#ffcf6a"
const AMBER = "#ffc85a"
export const WINGS = WING
const LEAD = { outer: 6 }

const silk = { deep: "#b0662c", high: "#fff6b8", round: 12, hatch: 0.08 }
const plum = (strokes: readonly Stroke[] = [], round = 8) => ({
  deep: PLUM_DEEP,
  high: PLUM_HIGH,
  round,
  strokes,
})
const linen = (strokes: readonly Stroke[] = [], round = 7) => ({
  deep: "#8a6ac0",
  high: "#ffffff",
  round,
  strokes,
})
const gold = (round = 5) => ({ deep: "#a8501e", high: "#fffbd0", round })

/** The same on the other side, where his far wings are. */
const turnedRound = (glass: Glass): Glass =>
  glass.map((shape) => ({
    ...shape,
    points: flipped(shape.points),
    ...(shape.cut && { cut: (x: number, y: number) => shape.cut!(-x, y) }),
    ...(shape.painted && {
      painted: {
        ...shape.painted,
        strokes: shape.painted.strokes?.map((stroke) => ({
          ...stroke,
          points: flipped(stroke.points),
        })),
      },
    }),
  }))

/** The lower wing, which he wears as one of his tails. It ends in a long tip. */
const hind = (isNear: boolean): Glass => [
  // The hem, as dark as evening, with a row of small lights in it, like candles
  {
    points: soften([
      -12, -12, 14, -14, 42, 12, 60, 46, 66, 76, 56, 96, 44, 95, 36, 111, 25,
      111, 20, 128, 16, 143, 9, 153, 0, 151, 0, 131, -8, 113, -21, 115, -30,
      101, -42, 99, -48, 75, -39, 42, -22, 10,
    ]),
    colors: [isNear ? HEM : "#4a3494"],
    light: isNear ? 1.4 : 1.1,
    ...LEAD,
    painted: plum(
      [
        ...along([-41, 86, -18, 101, 11, 104, 38, 99, 57, 84], 7, (x, y) =>
          spot(round(x, y, 4.2), WING_LIGHT),
        ),
        line([9, 118, 8, 144], 5, { paint: "light" }),
      ],
      7,
    ),
  },
  // Its panes, with the lead for veins
  {
    points: soften([
      -7, -6, 12, -8, 33, 16, 49, 48, 53, 74, 35, 86, 9, 90, -19, 87, -37, 73,
      -29, 42, -14, 12,
    ]),
    colors: isNear
      ? ["#ffdf62", WING, "#f2a62c", "#ffe884"]
      : ["#d4b23c", "#c8a438"],
    light: isNear ? 1.25 : 0.95,
    cut: alongLines(
      [-1, -14, -9, 34, -19, 94],
      [2, -14, 7, 34, 7, 94],
      [5, -14, 25, 34, 37, 94],
    ),
    inner: 3.2,
    outer: 3.6,
    painted: {
      ...silk,
      strokes: [
        // A band of dusk before the hem, as if the color had run
        line([-31, 68, -16, 80, 8, 83, 32, 79, 47, 68], 7, {
          paint: "#4a78e8",
          strength: 0.55,
        }),
        line([-3, 2, -12, 30, -18, 52], 2.2, { strength: 0.5 }),
        line([9, 0, 20, 28, 27, 54], 2.2, { strength: 0.5 }),
      ],
    },
  },
  // The plate that is painted on it, and looks like an eye.
  ...(
    [
      [18, "#fffdf0"],
      [12.5, "#3a7af0"],
      [5.5, "#241058"],
    ] as const
  ).map(([size, color], i) => ({
    points: round(6, 57, size),
    colors: [color],
    light: isNear ? 1.35 : 1,
    outer: i === 0 ? 3.6 : 0,
    painted: { round: 5 },
  })),
]

/** The upper wing. It is folded under the other one, until he opens all of them. */
const fore = (isNear: boolean): Glass => [
  {
    points: soften([
      -11, -12, 11, -13, 33, 18, 54, 62, 68, 104, 55, 118, 42, 116, 34, 130, 18,
      130, 8, 146, -10, 146, -22, 162, -42, 160, -50, 142, -45, 96, -33, 46,
      -21, 12,
    ]),
    colors: [isNear ? HEM : "#4a3494"],
    light: isNear ? 1.4 : 1.1,
    ...LEAD,
    painted: plum(
      [
        ...along([-36, 148, -12, 136, 12, 124, 36, 112, 58, 104], 7, (x, y) =>
          spot(round(x, y, 4.6), WING_LIGHT),
        ),
        line([-25, 22, -38, 70, -44, 120], 4, { paint: "light" }),
      ],
      8,
    ),
  },
  {
    points: soften([
      -6, -5, 9, -6, 27, 20, 46, 62, 55, 94, 28, 106, 2, 118, -22, 131, -35,
      132, -36, 96, -25, 48, -14, 14,
    ]),
    colors: isNear
      ? ["#ffe884", "#ffdf62", WING, "#f2a62c"]
      : ["#d4b23c", "#c8a438"],
    light: isNear ? 1.28 : 0.95,
    cut: alongLines(
      [-1, -14, -18, 60, -24, 140],
      [1, -14, 0, 60, 2, 130],
      [4, -14, 20, 50, 30, 120],
    ),
    inner: 3.2,
    outer: 3.6,
    painted: {
      ...silk,
      // The bars of a swallowtail, which look like the creases of a good coat
      strokes: [
        line([-22, 44, 2, 40, 30, 32], 9, { paint: HEM, strength: 0.9 }),
        line([-31, 80, -8, 74, 14, 70], 10, { paint: HEM, strength: 0.9 }),
        line([-33, 116, 0, 104, 46, 86], 5, {
          paint: "#4a78e8",
          strength: 0.5,
        }),
      ],
    },
  },
]
export const wings = {
  nearHind: hind(true),
  nearFore: fore(true),
  farHind: turnedRound(hind(false)),
  farFore: turnedRound(fore(false)),
}

/** All of his wings, drawn close around him like a cloak, up to the collar. */
export const cloak: Glass = [
  {
    points: soften([
      -40, -58, -12, -72, 20, -74, 50, -58, 62, -18, 64, 30, 52, 70, 34, 86, 22,
      80, 8, 98, -8, 84, -24, 94, -38, 78, -56, 66, -62, 24, -56, -22,
    ]),
    colors: [HEM],
    light: 1.4,
    ...LEAD,
    painted: plum(
      [
        ...along(
          [-48, 58, -30, 78, -6, 74, 10, 84, 34, 72, 50, 56],
          8,
          (x, y) => spot(round(x, y, 4.6), WING_LIGHT),
        ),
        line([-50, -14, -55, 20, -50, 50], 5, { paint: "light" }),
        line([8, -66, 14, -20, 10, 40, 6, 90], 6),
      ],
      12,
    ),
  },
  {
    points: soften([
      -34, -50, -10, -62, 8, -62, 12, -20, 8, 30, 0, 62, -26, 62, -46, 46, -49,
      14, -45, -20,
    ]),
    colors: ["#ffdf62", WING, "#f2a62c", "#ffe884"],
    light: 1.3,
    cut: alongLines([-40, -64, -32, 10, -34, 66], [-16, -68, -14, 10, -18, 66]),
    inner: 3.2,
    outer: 3.6,
    painted: {
      ...silk,
      round: 16,
      strokes: [
        line([-44, -12, -18, -22, 10, -24], 8, { paint: HEM, strength: 0.9 }),
      ],
    },
  },
  {
    points: soften([
      18, -62, 40, -50, 50, -16, 51, 26, 40, 56, 22, 64, 15, 30, 19, -20,
    ]),
    colors: ["#f2a62c", "#ffdf62"],
    light: 1.15,
    cut: alongLines([30, -64, 36, 10, 30, 70]),
    inner: 3.2,
    outer: 3.6,
    painted: {
      ...silk,
      strokes: [
        line([18, -24, 34, -20, 52, -8], 8, { paint: HEM, strength: 0.9 }),
      ],
    },
  },
  ...(
    [
      [-20, 26, 17, "#fffdf0"],
      [-20, 26, 12, "#3a7af0"],
      [-20, 26, 5, "#241058"],
    ] as const
  ).map(([x, y, size, color], i) => ({
    points: round(x, y, size),
    colors: [color],
    light: 1.35,
    outer: i === 0 ? 3.6 : 0,
    painted: { round: 5 },
  })),
]

/** His trousers, with a stripe of satin. */
export const thigh: Glass = [
  {
    points: limb([0, -5, 1, 26, 0, 56], [13, 11.5, 9]),
    colors: [PLUM],
    light: 1.25,
    ...LEAD,
    painted: plum([line([4, 0, 5, 28, 3, 52], 3.4, { paint: "light" })], 8),
  },
]
export const shin: Glass = [
  {
    points: limb([0, -4, -1, 20, 0, 43], [9.5, 9.5, 7]),
    colors: [PLUM],
    light: 1.25,
    ...LEAD,
    painted: plum([line([3, 0, 3, 20, 3, 36], 3.4, { paint: "light" })], 7),
  },
]
/** A shoe like a mirror, under a white spat with two buttons. */
export const shoe: Glass = [
  {
    points: soften([-12, -2, 4, -4, 18, 0, 32, 1, 37, 10, -12, 10]),
    colors: ["#3a2a80"],
    light: 1.35,
    outer: 5,
    painted: plum([line([14, 2, 30, 4], 3.4, { paint: "light" })], 5),
  },
  {
    points: soften([-10, -12, 8, -12, 12, -3, 18, 3, 2, 5, -11, 3]),
    colors: [LINEN],
    light: 1.35,
    outer: 4,
    painted: linen(
      [spot(round(4, -7, 1.8), "#d88a2a"), spot(round(7, -1, 1.8), "#d88a2a")],
      5,
    ),
  },
]

/** A chest like a pigeon's, and a shirtfront on it as stiff as a board. */
export const chest: Glass = [
  {
    points: soften([
      -18, 12, -24, -14, -29, -42, -25, -66, -5, -76, 19, -73, 35, -54, 35, -32,
      24, -10, 17, 12,
    ]),
    colors: [PLUM],
    light: 1.3,
    ...LEAD,
    painted: plum(
      [
        line([-21, -56, -22, -28, -14, 2], 5, { paint: "light" }),
        line([-14, 0, 2, 5, 16, 0], 3, { strength: 0.6 }),
      ],
      12,
    ),
  },
  // His waistcoat, as yellow as his wings
  {
    points: [-8, -50, 30, -48, 30, -32, 19, -8, 8, 7, 0, -14],
    colors: [WING, "#f2a62c"],
    light: 1.25,
    outer: 3.6,
    cut: alongLines([10, -60, 10, -20, 9, 20]),
    inner: 2.4,
    painted: {
      ...silk,
      round: 7,
      strokes: [-36, -24, -12].map((y) => spot(round(15, y, 2.6), "#8a3a28")),
    },
  },
  {
    points: [-10, -72, 20, -71, 32, -54, 25, -42, 12, -28, 0, -38, -9, -52],
    colors: [LINEN],
    light: 1.45,
    outer: 4,
    painted: linen(
      [
        line([10, -58, 11, -34], 2, { strength: 0.5 }),
        spot(round(15, -44, 2.6), "#d88a2a"),
      ],
      8,
    ),
  },
  // And the lapel of his coat over both
  {
    points: [-14, -70, -4, -70, -2, -46, 6, -14, -4, -20, -18, -40, -11, -46],
    colors: [HEM],
    light: 1.45,
    outer: 3.6,
    painted: plum([line([-9, -64, -8, -44, 1, -20], 3, { paint: "light" })], 5),
  },
]
export const bow: Glass = [
  ...[-1, 1].map((side) => ({
    points: soften([0, -3, side * 17, -12, side * 19, 10, 0, 4]),
    colors: [BOW],
    light: 1.3,
    outer: 4,
    painted: {
      deep: "#8a2f6a",
      high: "#ffe8c8",
      round: 6,
      strokes: [line([side * 4, 0, side * 13, -2], 2.2, { strength: 0.6 })],
    },
  })),
  {
    points: round(0, 0, 5.5),
    colors: [BOW],
    light: 1.4,
    outer: 3.4,
    painted: { deep: "#8a2f6a", high: "#ffe8c8", round: 4 },
  },
]

export const sleeve: Glass = [
  {
    points: limb([0, -2, 1, 20, 0, 41], [12.5, 10, 8.5]),
    colors: [PLUM],
    light: 1.35,
    ...LEAD,
    painted: plum([line([3, 2, 4, 20, 3, 36], 3, { paint: "light" })], 7),
  },
]
/** The other half of it, with a cuff. */
export const cuff: Glass = [
  {
    points: limb([0, -3, 0, 10, 0, 24], [8.5, 9, 10]),
    colors: [PLUM],
    light: 1.35,
    ...LEAD,
    painted: plum([line([4, 0, 4, 18], 2.6, { paint: "light" })], 6),
  },
  {
    points: [-10, 20, 10, 20, 9, 30, -9, 30],
    colors: [LINEN],
    light: 1.45,
    outer: 4,
    painted: linen([spot(round(4, 25, 2.2), GOLD)], 4),
  },
]
const glove = (strokes: readonly Stroke[]) => ({
  colors: [LINEN],
  light: 1.4,
  outer: 5,
  painted: linen(strokes, 6),
})
/** White gloves, which point down from his wrist: closed around something, or open. */
export const hands: Readonly<Record<"grip" | "open", Glass>> = {
  grip: [
    {
      points: soften([-8, -4, 8, -4, 13, 7, 12, 19, 2, 24, -9, 20, -11, 8]),
      ...glove([
        line([-7, 12, 3, 14, 11, 11], 2.4),
        line([-1, 22, 0, 15], 2),
        line([6, 21, 6, 15], 2),
      ]),
    },
  ],
  open: [
    {
      points: soften([-8, -4, 7, -4, 12, 3, 22, 4, 24, 11, 15, 15, 14, 26, 9, 37, 2, 36, -3, 39,
        -9, 37, -13, 32, -12, 12]), // prettier-ignore
      ...glove([
        line([4, 35, 4, 21], 2.2),
        line([-4, 37, -4, 21], 2.2),
        line([-9, 12, 0, 15, 9, 12], 2, { strength: 0.6 }),
      ]),
    },
  ],
}
/** The napkin over his arm. */
export const napkin: Glass = [
  {
    points: soften([-13, -5, 13, -6, 17, 22, 12, 50, 3, 40, -6, 52, -16, 42]),
    colors: [LINEN],
    light: 1.35,
    outer: 4.5,
    painted: linen([
      line([-5, 0, -7, 44], 2.6, { strength: 0.6 }),
      line([6, 0, 7, 38], 2.6, { strength: 0.6 }),
      line([-12, 34, 0, 32, 13, 36], 2.6, { paint: BOW }),
    ]),
  },
]
/** The same, shaken out: it lies along the x axis, and flies after his hand. */
export const lash: Glass = [
  {
    points: [
      0, -6, 36, -12, 74, -19, 112, -24, 146, -29, 150, 0, 143, 29, 112, 23, 74,
      18, 36, 11, 0, 6,
    ],
    colors: [LINEN, "#ffeccc"],
    light: 1.4,
    outer: 5.5,
    cut: (x) => Math.floor(x / 50),
    inner: 2.4,
    painted: linen(
      [
        line([10, -2, 70, -6, 132, -14], 3, { strength: 0.6 }),
        line([20, 3, 70, 7, 130, 14], 3, { strength: 0.6 }),
        line([133, -26, 136, 0, 130, 26], 5, { paint: BOW, width: [5] }),
      ],
      8,
    ),
  },
]

/** As it snaps out ahead of him. */
export const flag: Glass = [
  {
    points: soften([
      0, -6, 40, -18, 84, -20, 124, -34, 158, -30, 150, -4, 160, 22, 122, 18, 84, 26, 40, 12, 0, 6,
    ]), // prettier-ignore
    colors: [LINEN, "#ffeccc"],
    light: 1.4,
    outer: 5.5,
    cut: alongLines([60, -40, 52, 0, 62, 40], [112, -50, 104, 0, 112, 40]),
    inner: 2.4,
    painted: linen(
      [
        line([10, -2, 60, -8, 142, -20], 3, { strength: 0.6 }),
        line([14, 3, 70, 12, 140, 10], 3, { strength: 0.6 }),
        line([145, -30, 138, -4, 146, 18], 5, { paint: BOW, width: [5] }),
      ],
      8,
    ),
  },
]

/** Pale, with his nose held high. */
export const face: Glass = [
  {
    points: soften([
      -24, -30, -17, -52, 6, -57, 25, -48, 31, -35, 46, -36, 55, -28, 48, -19,
      34, -14, 31, 1, 19, 13, -3, 12, -19, -4,
    ]),
    colors: [FACE],
    light: 1.35,
    ...LEAD,
    painted: {
      deep: "#b47a9c",
      high: "#fffdf0",
      round: 11,
      depth: 0.4,
      strokes: [
        line([38, -19, 45, -21, 49, -19], 2.4),
        line([-9, -7, -6, 2, 1, 6], 2, { strength: 0.5 }),
        wash([44, -28, 50, -26], 7, 0.35, "#f08a78"),
        wash([-6, -8, 0, -4], 9, 0.25, "#f08a78"),
      ],
    },
  },
  // Hair that was parted with a ruler.
  {
    points: soften([
      -27, -8, -34, -12, -32, -40, -19, -60, 2, -64, 9, -59, 18, -62, 34, -52,
      33, -40, 22, -48, 9, -54, -5, -48, -14, -36, -17, -12,
    ]),
    colors: [HEM],
    light: 1.35,
    outer: 5,
    painted: plum(
      [
        line([9, -58, 8, -53], 3.4),
        line([-26, -34, -16, -52, 0, -60], 4, { paint: "light" }),
        line([-24, -16, -21, -34, -10, -48], 2, { strength: 0.6 }),
        line([14, -58, 26, -53, 31, -46], 3, { paint: "light" }),
      ],
      8,
    ),
  },
]
/** One of them acts as much as ten eyes: it goes up, or comes down over an eye. */
export const brow: Glass = [
  {
    points: limb([-12, 2, -3, -3, 12, 0], [3, 4.6, 2.4]),
    colors: [HEM],
    light: 1.2,
    outer: 2.6,
    painted: plum([], 3),
  },
]
/** Half of the long tongue of a butterfly. He wears it rolled up, as a moustache. */
const whisker = (side: number): Glass => [
  {
    points: limb(
      [
        0,
        0,
        side * 11,
        6,
        side * 23,
        2,
        side * 29,
        -8,
        side * 21,
        -15,
        side * 15,
        -8,
      ],
      [4.4, 5.6, 4.8, 3.8, 2.8, 1.8],
    ),
    colors: ["#c9a4ff"],
    light: 1.45,
    outer: 3,
    painted: plum([], 4),
  },
]
export const whiskers = { near: whisker(-1), far: whisker(1) }
/** As wide as it ever is. It closes at its upper edge. */
export const mouth: Glass = [
  {
    points: soften([-11, 0, 0, -2, 12, 0, 11, 13, 0, 20, -10, 14]),
    colors: [NIGHT],
    light: 0.5,
    outer: 3.4,
    painted: {
      strokes: [spot(soften([-6, 13, 1, 9, 8, 12, 5, 17, -3, 17]), BOW)],
    },
  },
]

export const feeler: Glass = [
  {
    points: limb([0, 0, -4, -14, -14, -23, -30, -25], [4, 3.6, 3.2, 3]),
    colors: [HEM],
    light: 1.25,
    outer: 3.6,
    painted: plum([], 3),
  },
]
/** At the end of it: a small lamp, and the last thing that he does before a blow. */
export const bulb: Glass = [
  {
    points: round(0, 0, 9.5, 8),
    colors: [AMBER],
    light: 1.55,
    outer: 3.4,
    painted: { deep: "#e08a2a", high: "#fffbd8", round: 5 },
  },
]

export const eyes = (gaze: Look, isBright = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 12.5 + 7,
        y: 0,
        size: side < 0 ? 8.6 : 7.8,
        color: isBright ? "#ffd84a" : "#ffc23a",
        high: isBright ? "#fffff0" : "#fff8c0",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      gaze,
    ),
  )

const sized = (glass: Glass, size: number, down = 0): Glass =>
  glass.map((shape) => ({
    ...shape,
    points: shape.points.map((value, at) =>
      at % 2 ? value * size + down : value * size,
    ),
    ...(shape.cut && {
      cut: (x: number, y: number) => shape.cut!(x / size, (y - down) / size),
    }),
    painted: {
      ...shape.painted,
      strokes: shape.painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: stroke.points.map((value, at) =>
          at % 2 ? value * size + down : value * size,
        ),
        width: stroke.width.map((wide) => wide * size),
      })),
    },
  }))

/** His silver dome, large enough for a guest. It stands on 0, 0. */
export const dome: Glass = [
  {
    points: round(0, -164, 13, 12),
    colors: [GOLD],
    light: 1.45,
    outer: 5,
    painted: gold(6),
  },
  {
    points: soften([
      -88, -12, -86, -62, -66, -112, -30, -142, 0, -150, 30, -142, 66, -112, 86,
      -62, 88, -12,
    ]),
    colors: [SILVER, "#98aae6", "#bccaf6"],
    light: 1.12,
    outer: 7,
    cut: alongLines([-36, -156, -52, -80, -54, 0], [36, -156, 52, -80, 54, 0]),
    inner: 3,
    painted: {
      deep: "#4a4aa0",
      high: "#ffffff",
      round: 34,
      hatch: 0.08,
      strokes: [
        line([46, -124, 68, -84, 73, -38], 12, { paint: "light" }),
        line([-70, -80, -56, -110, -38, -128], 5, { strength: 0.5 }),
        wash([-76, -24, 0, -16, 76, -24], 16, 0.4),
        // A swallowtail is engraved on it, as on all that is his.
        ...[-1, 1].flatMap((side) => [
          line(
            [
              0,
              -62,
              side * 15,
              -96,
              side * 38,
              -94,
              side * 33,
              -66,
              side * 7,
              -58,
            ],
            3,
            { strength: 0.7 },
          ),
          line([side * 5, -56, side * 24, -50, side * 21, -32, 0, -54], 3, {
            strength: 0.7,
          }),
        ]),
      ],
    },
  },
  {
    points: [-98, -16, 98, -16, 100, -6, 92, 0, -92, 0, -100, -6],
    colors: [GOLD],
    light: 1.35,
    outer: 6,
    painted: {
      ...gold(6),
      strokes: along([-90, -8, 90, -8], 13, (x, y) =>
        spot(round(x, y, 2.4), "#a8501e"),
      ),
    },
  },
]

/** What he throws, as he has it in his hand. */
export const card = sized(plate, 0.92, 46)
export const disc = sized(trayGlass, 0.98)
export const treat = sized(pudding, 0.78)
/** Of white china, and far too full: the soup shines in it. */
export const tureen: Glass = [
  {
    points: soften([-44, -18, 44, -18, 40, 8, 20, 27, 22, 34, -22, 34, -20, 27,
      -40, 8]), // prettier-ignore
    colors: ["#f2f4ff"],
    light: 1.35,
    outer: 6,
    painted: {
      deep: "#5a68c8",
      high: "#ffffff",
      round: 12,
      strokes: [
        line([-36, -2, 0, 5, 36, -2], 3.4, { paint: "#4a78e8" }),
        line([-28, 12, 0, 18, 28, 12], 2.4, { paint: "#8a9ae0" }),
      ],
    },
  },
  {
    points: round(0, -18, 46, 11),
    colors: ["#ffb040"],
    light: 1.55,
    outer: 5,
    painted: {
      deep: "#e0702a",
      high: "#fff6c0",
      strokes: [spot(round(-13, -20, 6, 2.4), "#fff6c0")],
    },
  },
]
export const steam: Glass = broth.slice(0, 2).map((shape) => ({
  ...shape,
  colors: ["#ffd89a"],
}))

/** His tray from its edge, as he holds it up, with its foot on 0, 0. */
export const salver: Glass = [
  {
    points: [-58, -10, 58, -10, 50, 1, -50, 1],
    colors: [SILVER],
    light: 1.35,
    outer: 5,
    painted: {
      deep: "#4a4aa0",
      high: "#ffffff",
      round: 4,
      strokes: [line([-50, -6, 50, -6], 3, { paint: GOLD })],
    },
  },
]
const saucer: Glass = [
  {
    points: soften([-38, -13, 38, -13, 24, -3, 14, 0, -14, 0, -24, -3]),
    colors: ["#f2f4ff"],
    light: 1.35,
    outer: 4.5,
    painted: {
      deep: "#5a68c8",
      high: "#ffffff",
      round: 5,
      strokes: [line([-32, -9, 0, -7, 32, -9], 3, { paint: "#4a78e8" })],
    },
  },
]
/** What is in his tower. */
export const dishes: Readonly<Record<string, Glass>> = {
  plate: saucer,
  cloche: sized(cloche, 0.66),
  pudding: sized(pudding, 0.72),
}

const tongueOf = (x: number, y: number, high: number) =>
  soften([x, y, x - 15, y - 12, x - 11, y - high * 0.55, x + 3, y - high, x + 8,
    y - high * 0.5, x + 15, y - 12]) // prettier-ignore
/** Three flames in one, that stand on 0, 0. */
export const flames: Glass = (
  [
    [-25, 6, 40],
    [25, 6, 36],
    [0, 0, 56],
  ] as const
).map(([x, y, high]) => ({
  points: tongueOf(x, y, high),
  colors: ["#ff7a1e"],
  light: 1.35,
  outer: 3.4,
  painted: {
    deep: "#e8502a",
    high: "#fff0a0",
    round: 9,
    strokes: [
      spot(soften([x, y - 4, x - 6, y - 11, x, y - high * 0.5, x + 6, y - 11]), "#fff6c0"), // prettier-ignore
    ],
  },
}))

/** What is seen of something that goes too fast: it is the same glass, drawn out. */
const smear = (
  points: readonly number[],
  colors: readonly string[],
  strokes: readonly Stroke[] = [],
): Glass => [
  {
    points: soften(points),
    colors,
    light: 1.45,
    outer: 5,
    painted: { deep: "#8a6ac0", high: "#ffffff", round: 12, strokes },
  },
]
export const smears = {
  /** Over his head, and down to the floor before him: around 0, 0 at his feet. */
  napkin: smear(
    [
      -14, -232, 70, -240, 150, -212, 206, -150, 222, -92, 200, -40, 150, -26,
      176, -72, 174, -118, 138, -164, 76, -196,
    ],
    [LINEN, "#ffd8c0"],
    [
      line([10, -224, 110, -214, 180, -158, 202, -92], 4, { strength: 0.6 }),
      line([40, -212, 124, -188, 172, -136, 180, -80], 3, { strength: 0.5 }),
      line([128, -218, 196, -152, 214, -92, 192, -42], 7, { paint: BOW }),
    ],
  ),
  lid: smear(
    [
      -40, -346, 30, -352, 104, -320, 158, -262, 184, -204, 120, -206, 84, -254,
      30, -296,
    ],
    [SILVER, "#e6ecff"],
    [
      line([-20, -338, 60, -328, 130, -276, 168, -214], 6, { paint: GOLD }),
      line([0, -318, 60, -302, 110, -256, 138, -212], 4, { strength: 0.5 }),
    ],
  ),
  tray: smear(
    [-70, -226, -10, -262, 60, -254, 112, -214, 62, -226, -4, -236],
    [SILVER],
    [line([-50, -234, 0, -250, 60, -242], 4, { paint: GOLD })],
  ),
}
