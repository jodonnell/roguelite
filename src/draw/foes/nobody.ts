import { alongLines, line, ring, spot, type Stroke, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * What Nobody wears. All of it is lost property: a coat that somebody has outgrown, a
 * hat that blew under the bed, and two gloves that never were a pair. In it is nothing
 * but two eyes. How it is seen in the dark and in the light is in `src/draw/hollow.ts`.
 */

const COAT = "#2f9aa6"
const COAT_LIGHT = "#4bb9b4"
const COAT_DEEP = "#2b2a80"
const COAT_HIGH = "#d2fff0"
const LINING = "#f0b07c"
const CREAM = "#ffe9c4"
const HAT = "#3b6fb0"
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
const coat: Glass = [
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
    points: ring(x, y, 9).slice(0, 24),
    colors: [color],
    light: 1.4,
    outer: 4,
    painted: {
      deep: "#8a4a5c",
      high: "#fffbe0",
      round: 4,
      strokes: [
        spot(ring(x - 2.6, y, 1.6).slice(0, 24), "ink"),
        spot(ring(x + 2.6, y, 1.6).slice(0, 24), "ink"),
      ],
    },
  },
]
/** No two of them are alike either. */
const buttons: Glass = [
  ...button(-40, -204, BRASS),
  ...button(-42, -160, "#ffe9c4"),
  ...button(-39, -116, "#9fe0c0"),
]

/** It stands up on both sides of where a face would be. */
const collar: Glass = [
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

/** The dark that he is made of. */
const hollow: Glass = [
  {
    points: ring(0, -274, 50, 40).slice(0, 24),
    colors: [NIGHT, "#1d1040"],
    light: 0.4,
    outer: 4,
    cut: (x, y) => (x * 0.3 + y < -268 ? 0 : 1),
    inner: 0,
    painted: { deep: "#05020e", high: "#3a2a78", round: 16, strokes: [] },
  },
]

/** It blew in one night, and it is too large for anybody. */
const hat: Glass = [
  {
    points: [
      -46, -6, -50, -40, -38, -66, -8, -74, 14, -66, 40, -72, 50, -44, 47, -6,
    ],
    colors: [HAT, "#4a86c4"],
    light: 1.14,
    cut: alongLines([4, -90, -6, -40, 0, 10]),
    ...LEAD,
    painted: {
      deep: "#2a2070",
      high: "#d8f0ff",
      round: 20,
      hatch: 0.13,
      strokes: [
        line([-8, -70, 2, -56, 14, -64], 4),
        line([-38, -56, -42, -36, -40, -22], 4, { paint: "light" }),
        line([30, -60, 36, -44, 34, -28], 3),
      ],
    },
  },
  {
    points: [-49, -6, -51, -24, 0, -19, 51, -24, 49, -6, 0, 0],
    colors: [LINING],
    light: 1.3,
    outer: 4.5,
    painted: {
      deep: "#a85a78",
      high: "#fff2c4",
      round: 7,
      strokes: [line([-44, -16, 0, -11, 44, -16], 2.6, { paint: "light" })],
    },
  },
  {
    points: [
      -96, 0, -70, -10, -30, -5, 0, -3, 30, -5, 72, -12, 100, -6, 78, 9, 30, 13,
      -24, 13, -72, 12,
    ],
    colors: ["#4a86c4", HAT, "#5a98cc"],
    light: 1.16,
    cut: alongLines([-40, -20, -34, 20], [38, -20, 32, 20]),
    ...LEAD,
    painted: {
      deep: "#2a2070",
      high: "#d8f0ff",
      round: 9,
      strokes: [line([-78, 1, -20, 4, 60, 0], 3, { paint: "light" })],
    },
  },
]
/** What hangs on everything that somebody has handed in. No name is on it. */
const tag: Glass = [
  {
    points: limb([0, 0, 2, 12, 0, 22], [1.6, 1.6]),
    colors: [CREAM],
    light: 1.1,
    outer: 2.4,
  },
  {
    points: [-11, 26, 0, 18, 11, 26, 12, 54, -12, 54],
    colors: [CREAM],
    isSharp: true,
    light: 1.4,
    outer: 4,
    painted: {
      deep: "#c08a7c",
      high: "#fffbe8",
      round: 5,
      strokes: [
        spot(ring(0, 27, 2.2).slice(0, 24), "ink"),
        line([-7, 38, 7, 37], 2.2),
        line([-7, 45, 7, 44], 2.2),
      ],
    },
  },
]

const eyesOf = (look: Look, isHot = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 20,
        y: 0,
        size: 12.5,
        color: isHot ? "#ff4a24" : "#ffc23a",
        high: isHot ? "#ffc070" : "#fff8c0",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      look,
    ),
  )
export const EYES_AT = [4, -274] as const
export const EYES = {
  idle: eyesOf("calm"),
  "idle wake": eyesOf("sly"),
  "idle crack": eyesOf("wide"),
  "idle home": eyesOf("wide"),
  windup: eyesOf("angry", true),
  "windup fetch": eyesOf("tired"),
  "strike fetch": eyesOf("tired"),
  strike: eyesOf("angry", true),
  rest: eyesOf("tired"),
  "rest caught": eyesOf("shut"),
} as const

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

export const nobody: FoeGlass = {
  scale: 1,
  gives: 0.6,
  scatters: 2,
  parts: {
    coat: { isLost: true, glass: coat },
    buttons: { isLost: true, on: "coat", glass: buttons },
    hollow: { isLost: true, glass: hollow },
    eyes: {
      isLost: true,
      at: EYES_AT,
      blinks: true,
      looks: EYES,
    },
    collar: { isLost: true, glass: collar },
    hat: { isLost: true, at: [0, -312], late: 0.1, glass: hat },
    tag: {
      isLost: true,
      on: "hat",
      at: [74, 8],
      late: 0.6,
      hangs: true,
      points: Math.PI / 2,
      glass: tag,
    },
  },
  poses: {
    idle: { pose: {}, steps: 14 },
    "idle wake": { pose: { hat: { y: 26 }, collar: { y: 10 } } },
    // It is taken off to whoever has seen him.
    "idle home": { pose: { hat: { y: -14, turn: -0.12 } }, steps: 26 },
    "idle crack": {
      pose: { hat: { y: -5, turn: 0.1 } },
      steps: 10,
    },
    windup: {
      pose: { hat: { y: -3 }, all: { turn: -0.045, tall: 0.01 } },
      steps: 20,
      ease: creep,
    },
    "windup clap": {
      pose: { hat: { y: -3 }, all: { wide: 0.05 } },
      steps: 20,
      ease: creep,
    },
    "strike clap": { pose: { hat: { y: 14 }, all: { tall: -0.05 } }, steps: 3 },
    strike: {
      pose: { hat: { y: 8 }, all: { turn: 0.05, tall: -0.05 } },
      steps: 6,
    },
    rest: {
      pose: { hat: { y: 7 }, all: { tall: -0.05 } },
      steps: 14,
      ease: easeOut,
    },
    "rest caught": {
      pose: { hat: { y: -14, turn: 0.35 }, all: { turn: -0.08, tall: -0.08 } },
      steps: 6,
    },
  },
  stirs: ({ time, ahead }) => ({
    all: { y: Math.sin(time / 24) * 4 },
    coat: { wide: Math.sin(time / 24 + 1) * 0.02, turn: -ahead * 0.012 },
    hat: { y: Math.sin(time / 24 - 0.7) * 2 },
  }),
  splinters: [COAT, COAT_LIGHT, LINING, CREAM, HAT],
}
