import {
  alongLines,
  line,
  spot,
  round,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass } from "../glass/paintPart"

/*
 * What somebody has left behind in three rooms of the castle, as it lies about or hangs
 * on a hook: a coat and a pair of gloves. How they are worn is in `foes/nobody.ts`.
 */

const COAT = "#2f9aa6"
const COAT_LIGHT = "#4bb9b4"
const COAT_DEEP = "#2b2a80"
const COAT_HIGH = "#d2fff0"
const LINING = "#f0b07c"
const CREAM = "#ffe9c4"
const NIGHT = "#150a2a"
const LEAD = { outer: 7 }
const BRASS = "#ffc65a"

const cloth = (strokes: readonly Stroke[] = [], round = 22) => ({
  deep: COAT_DEEP,
  high: COAT_HIGH,
  round,
  hatch: 0.14,
  strokes,
})

/** It hangs on nothing at all, and is worn at the hem. */
export const coat: Glass = [
  {
    points: [
      -58, -240, -80, -196, -90, -120, -96, -58, -78, -44, -60, -56, -44, -42,
      -24, -54, 0, -44, 24, -54, 44, -42, 60, -56, 78, -44, 96, -58, 90, -120,
      80, -196, 58, -240, 0, -250,
    ],
    colors: [COAT, COAT_LIGHT, "#3a86b4"],
    light: 1.14,
    cut: alongLines(
      [-40, -270, -52, -160, -40, -30],
      [40, -270, 52, -160, 40, -30],
    ),
    inner: 4,
    ...LEAD,
    painted: cloth(
      [
        line([-70, -210, -78, -140, -80, -70], 5, { paint: "light" }),
        line([-60, -190, -68, -130, -62, -66], 3),
        line([62, -196, 70, -130, 66, -66], 3.4),
        line([78, -170, 82, -110, 84, -66], 3),
        wash([-70, -62, 0, -58, 70, -62], 14, 0.5),
        // Pockets that he has nothing to put into.
        line([-76, -122, -62, -114, -50, -118], 4),
        line([52, -118, 64, -114, 78, -122], 4),
      ],
      34,
    ),
  },
  // It stands open, and there is nobody in it.
  {
    points: [
      -26, -244, 26, -244, 32, -190, 24, -120, 30, -50, 0, -44, -30, -50, -24,
      -120, -32, -190,
    ],
    colors: [LINING, "#e89c74"],
    light: 1.08,
    cut: (x) => (x < 0 ? 0 : 1),
    inner: 0,
    outer: 5,
    painted: {
      deep: "#7a3a86",
      high: "#fff0c8",
      round: 9,
      hatch: 0.1,
      strokes: [],
    },
  },
  {
    points: [
      -15, -248, 15, -248, 19, -190, 11, -122, 17, -52, 0, -47, -17, -52, -11,
      -122, -19, -190,
    ],
    colors: [NIGHT],
    light: 0.32,
    outer: 3,
    painted: { strokes: [] },
  },
  // A patch, sewn on by somebody who was kind.
  {
    points: [40, -96, 68, -100, 72, -74, 44, -70],
    colors: ["#e6c25e"],
    light: 1.2,
    outer: 3.5,
    isSharp: true,
    painted: {
      deep: "#9a5a5a",
      high: "#fff3b8",
      round: 6,
      strokes: [line([44, -90, 64, -93], 2.6), line([46, -80, 67, -83], 2.6)],
    },
  },
]

const button = (x: number, y: number, color: string): Glass => [
  {
    points: round(x, y, 9),
    colors: [color],
    light: 1.4,
    outer: 4,
    painted: {
      deep: "#8a4a5c",
      high: "#fffbe0",
      round: 4,
      strokes: [
        spot(round(x - 2.6, y, 1.6), "ink"),
        spot(round(x + 2.6, y, 1.6), "ink"),
      ],
    },
  },
]
/** No two of them are alike either. */
export const buttons: Glass = [
  ...button(-40, -204, BRASS),
  ...button(-42, -160, "#ffe9c4"),
  ...button(-39, -116, "#9fe0c0"),
]

/** It stands up on both sides of where a face would be. */
export const collar: Glass = [
  {
    points: [
      -14, -230, -54, -236, -82, -262, -94, -304, -66, -296, -50, -274, -30,
      -256,
    ],
    colors: [COAT_LIGHT],
    light: 1.2,
    ...LEAD,
    painted: cloth(
      [
        line([-82, -290, -66, -262, -34, -244], 3.6, { paint: "light" }),
        wash([-30, -246, -50, -262, -62, -284], 9, 0.45),
      ],
      14,
    ),
  },
  {
    points: [
      14, -230, 54, -236, 82, -262, 94, -304, 66, -296, 50, -274, 30, -256,
    ],
    colors: [COAT],
    light: 1.2,
    ...LEAD,
    painted: cloth(
      [
        line([82, -290, 68, -262, 40, -244], 3),
        wash([30, -246, 50, -262, 62, -284], 9, 0.45),
      ],
      14,
    ),
  },
]

const GLOVE_STROKES = [
  line([-20, 6, -21, 22, -19, 36], 3),
  line([1, 8, 0, 26, 1, 42], 3),
  line([21, 6, 21, 22, 19, 36], 3),
  // Three seams, as on every good glove.
  line([-14, -26, -12, -12, -13, -2], 3.4),
  line([1, -28, 1, -12, 1, 0], 3.4),
  line([16, -26, 14, -12, 14, -2], 3.4),
]
const PALM = [
  -36, -38, -44, -10, -58, 0, -60, 14, -48, 20, -40, 12, -39, 34, -31, 47, -21,
  46, -17, 36, -13, 51, -2, 58, 9, 52, 13, 37, 18, 47, 29, 47, 38, 33, 42, 2,
  40, -22, 34, -38,
]
const glove = (
  colors: readonly string[],
  deep: string,
  cuff: string,
): Glass => [
  {
    points: PALM,
    colors,
    light: 1.2,
    cut: alongLines([-70, -8, 0, 6, 60, -4]),
    inner: 0,
    outer: 6.5,
    painted: {
      deep,
      high: "#fffdf0",
      round: 17,
      hatch: 0.1,
      strokes: [
        ...GLOVE_STROKES,
        wash([-30, 30, 0, 44, 32, 30], 8, 0.3),
        line([28, -24, 34, 0, 33, 26], 4, { paint: "light" }),
      ],
    },
  },
  {
    points: [-42, -32, -40, -54, 0, -58, 40, -54, 41, -32, 0, -27],
    colors: [cuff],
    light: 1.25,
    outer: 5.5,
    painted: {
      deep: "#5a3a86",
      high: "#fff2c4",
      round: 8,
      strokes: [
        line([-24, -52, -25, -34], 2.6),
        line([-8, -54, -8, -32], 2.6),
        line([9, -54, 9, -32], 2.6),
        line([25, -52, 26, -34], 2.6),
      ],
    },
  },
]
/** One is for dances, and the other for snow. */
export const GLOVES: readonly [Glass, Glass] = [
  glove([CREAM, "#ffe0b0"], "#a86a88", LINING),
  glove(["#a8e0c0", "#90d0b8"], "#3a5a94", "#e6c25e"),
]
