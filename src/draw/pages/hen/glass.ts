import { along, line, ring, spot, wash } from "@/src/draw/glass/brush"
import { bricks, shards } from "@/src/draw/glass/cuts"
import { mixed } from "@/src/draw/glass/doors"
import { lampEye } from "@/src/draw/glass/gaze"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { BRANCH_COLORS } from "@/src/draw/upgrades/colors"
import type { Branch } from "@/src/sim/upgrades/upgrade"

/*
 * The hen of the house and hers: a tail feather for each branch, her chicks, the egg
 * that is next, and the hill that she stands on.
 */

/** Small feathers that lie over each other like the tiles of a roof. */
const scales = (wide: number, high: number) => (x: number, y: number) => {
  const last = Math.ceil(y / high) + 1
  for (let row = last; row > last - 4; row -= 1) {
    const shift = row & 1 ? wide / 2 : 0
    const column = Math.round((x - shift) / wide)
    const far = Math.hypot(
      x - shift - column * wide,
      (y - (row - 1) * high) * 1.05,
    )
    if (y >= (row - 1) * high && far < wide * 0.58) {
      return (row + 20) * 60 + column + 30
    }
  }
  return (Math.floor(y / high) + 20) * 60 + Math.round(x / wide) + 30
}

/** Where the quill of a feather begins, before the eye that is at 0, 0. */
export const QUILL = -196
const VANE = [
  -196, -7, -120, -20, -64, -48, 0, -72, 50, -54, 94, 0, 50, 54, 0, 72, -64, 48,
  -120, 20, -196, 7,
]
/** Barbs that lie at a slant on both sides of the quill. */
const barbs = (x: number, y: number) =>
  (y < 0 ? 100 : 0) + Math.floor((x - Math.abs(y) * 0.8) / 40) + 20

const createVane = (branch: Branch): Glass => {
  const [deep, middle, high] = BRANCH_COLORS[branch]
  return [
    {
      points: VANE,
      colors: [middle, middle, high, middle],
      light: 1.05,
      outer: 6,
      inner: 2.4,
      cut: barbs,
      painted: {
        deep,
        high,
        round: 26,
        depth: 0.5,
        grain: 0,
        strokes: [
          line([-190, 0, -40, 0], 6, { paint: high as `#${string}` }),
          wash([-40, 0, 60, 0], 60, 0.35),
        ],
      },
    },
  ]
}
const branches = Object.keys(BRANCH_COLORS) as Branch[]
export const vanes = Object.fromEntries(
  branches.map((branch) => [branch, createVane(branch)]),
) as Record<Branch, Glass>

/** How large the eye of a feather is: the dark glass that its picture lies on. */
const EYE = 50
export const eyeGlass: Glass = [
  {
    points: ellipse(0, 0, EYE, EYE, 30),
    colors: ["#2a2f7a"],
    light: 0.7,
    outer: 5,
    painted: { deep: "#14153e", high: "#4a55b4", round: 18, depth: 0.4 },
  },
]

/** The deep color of a branch, with this much of the night in it. */
const NIGHT = "#1c1650"
const RAYS = 10
/**
 * The same eye once its picture is lit: rays in the color of its branch, and light
 * behind the picture, so that its outline is clear.
 */
const createLitEye = (branch: Branch): Glass => {
  const [deep, middle] = BRANCH_COLORS[branch]
  const night = mixed(deep, NIGHT, 0.78)
  return [
    {
      points: ellipse(0, 0, EYE, EYE, 30),
      colors: [night, mixed(deep, NIGHT, 0.62)],
      light: 0.66,
      outer: 5,
      inner: 1,
      cut: (x, y) =>
        Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1) * RAYS + 0.5) % RAYS,
      painted: {
        deep: NIGHT,
        high: middle,
        round: 12,
        depth: 0.6,
        strokes: [
          wash([-4, 0, 4, 0], 36, 0.4, middle as `#${string}`),
          line(ring(0, 0, 45), 3.2, { paint: middle as `#${string}` }),
        ],
      },
    },
  ]
}
export const litEyes = Object.fromEntries(
  branches.map((branch) => [branch, createLitEye(branch)]),
) as Record<Branch, Glass>

const DOWN = { deep: "#8a5a44", high: "#fff6dc" }
const BEAK = "#ffb52e"

/** She stands with her feet at 0, 228, and looks straight at whoever looks at her. */
export const henBody: Glass = [
  ...[-1, 1].flatMap((side): Shape[] => [
    {
      points: limb([side * 34, 130, side * 38, 214], [8, 7]),
      colors: ["#f5a53a"],
      isSharp: true,
      outer: 5,
      painted: { deep: "#a8581e", high: "#ffd88a", round: 6 },
    },
    ...[-28, 0, 28].map((toe): Shape => ({
      points: limb([side * 38, 208, side * 38 + toe, 228], [7, 5]),
      colors: ["#f5a53a"],
      isSharp: true,
      outer: 4,
      painted: { deep: "#a8581e", high: "#ffd88a", round: 5 },
    })),
  ]),
  {
    points: [
      0, -146, 46, -130, 62, -84, 74, -36, 116, 20, 124, 84, 80, 142, 0, 162,
      -80, 142, -124, 84, -116, 20, -74, -36, -62, -84, -46, -130,
    ],
    colors: ["#e4cfae", "#f0dfc0", "#d6bb96"],
    light: 1,
    outer: 7,
    inner: 2.4,
    cut: (x, y) => (y < -40 ? 0 : scales(58, 44)(x, y)),
    painted: {
      ...DOWN,
      round: 44,
      depth: 0.55,
      strokes: [
        wash([-60, 120, 0, 148, 60, 120], 60, 0.5),
        ...along([-30, -8, 0, 4, 30, -8], 4, (x, y) =>
          line([x - 5, y, x, y + 7, x + 5, y], 2.5, { strength: 0.6 }),
        ),
      ],
    },
  },
  ...[-1, 1].map((side): Shape => {
    const wing = [68, -16, 126, 20, 146, 78, 120, 126, 84, 96, 60, 40]
    return {
      points: wing.map((value, i) => (i % 2 ? value : value * side)),
      colors: ["#b0825c", "#c4986c", "#9c6e4c"],
      light: 0.95,
      outer: 6,
      inner: 2.4,
      cut: (x, y) =>
        Math.floor((y + 40 - Math.abs(Math.abs(x) - 96) * 0.6) / 34),
      painted: { deep: "#5a3040", high: "#f0c898", round: 24, depth: 0.6 },
    }
  }),
  // A comb like a crown that has slipped
  {
    points: [
      -34, -130, -42, -168, -20, -152, -6, -186, 11, -154, 32, -172, 33, -130,
    ],
    colors: ["#e8864e"],
    light: 1.1,
    isSharp: true,
    outer: 5,
    painted: { deep: "#a03a5a", high: "#ffc88a", round: 14 },
  },
  ...lampEye(
    {
      x: -25,
      y: -98,
      size: 16,
      color: "#ffc23e",
      high: "#fff2b0",
      inward: 1,
      dark: "#7a4a4a",
    },
    "calm",
  ),
  ...lampEye(
    {
      x: 25,
      y: -98,
      size: 16,
      color: "#ffc23e",
      high: "#fff2b0",
      inward: -1,
      dark: "#7a4a4a",
    },
    "calm",
  ),
  {
    points: [-14, -58, 0, -68, 14, -58, 11, -32, 0, -26, -11, -32],
    colors: ["#e8864e"],
    light: 1,
    outer: 4,
    painted: { deep: "#a03a5a", high: "#ffb88a", round: 10 },
  },
  {
    points: [-18, -76, 0, -88, 18, -76, 0, -53],
    colors: [BEAK, "#ffd06a"],
    light: 1.2,
    isSharp: true,
    outer: 5,
    inner: 2,
    cut: (_, y) => (y < -75 ? 0 : 1),
    painted: { deep: "#b8641e", high: "#fff0b0", round: 10 },
  },
]

/** A chick of hers, that wears a scarf in the color of the hero whose it is. */
const createChick = (branch: Branch): Glass => {
  const [deep, middle, high] = BRANCH_COLORS[branch]
  return [
    ...[-1, 1].map((side): Shape => ({
      points: limb([side * 13, 28, side * 15, 46, side * 24, 48], [4, 4, 3]),
      colors: ["#f5a53a"],
      isSharp: true,
      outer: 4,
      painted: { deep: "#a8581e", high: "#ffd88a", round: 4 },
    })),
    {
      points: [
        0, -50, 26, -42, 34, -20, 44, 6, 30, 32, 0, 38, -30, 32, -44, 6, -34,
        -20, -26, -42,
      ],
      colors: ["#ffe9a8"],
      light: 1.15,
      outer: 5.5,
      painted: { deep: "#c88a3e", high: "#fffbe4", round: 24, depth: 0.45 },
    },
    {
      points: [
        -36, -6, 0, 6, 36, -6, 34, 8, 14, 16, 16, 34, 4, 34, 2, 17, -34, 8,
      ],
      colors: [middle],
      light: 1.1,
      outer: 4,
      painted: { deep, high, round: 9 },
    },
    ...[-1, 1].flatMap((side) =>
      lampEye(
        {
          x: side * 13,
          y: -25,
          size: 8,
          color: "#ffb52e",
          high: "#fff2b0",
          inward: side < 0 ? 1 : -1,
          dark: "#b8843e",
        },
        "wide",
      ),
    ),
    {
      points: [-8, -15, 0, -21, 8, -15, 0, -5],
      colors: [BEAK],
      light: 1.2,
      isSharp: true,
      outer: 3.5,
      painted: { deep: "#b8641e", high: "#fff0b0", round: 5 },
    },
  ]
}
export const chicks = Object.fromEntries(
  branches.map((branch) => [branch, createChick(branch)]),
) as Record<Branch, Glass>

export const egg: Glass = [
  {
    points: [
      0, -46, 20, -36, 33, -8, 34, 16, 20, 40, 0, 47, -20, 40, -34, 16, -33, -8,
      -20, -36,
    ],
    colors: ["#e8dcf4", "#d4c4ea"],
    light: 0.95,
    outer: 5.5,
    inner: 2.4,
    cut: (x, y) =>
      y < 4 + Math.abs(((((x + 60) % 20) + 20) % 20) - 10) ? 0 : 1,
    painted: {
      deep: "#6a5a9c",
      high: "#fffaff",
      round: 22,
      strokes: [
        spot(ellipse(-11, -18, 6, 10, 14), "light", { strength: 0.8, soft: 4 }),
      ],
    },
  },
]

/** The hill. It is shown twice as large as it is here. */
export const HILL_SCALE = 2
export const hill: Glass = [
  {
    points: [
      -620, 300, -620, 60, -420, 22, -180, 4, 0, -4, 180, 4, 420, 22, 620, 60,
      620, 300,
    ],
    colors: ["#2f7a5c", "#3a8a5c", "#2a6a5e", "#357f52"],
    light: 0.72,
    outer: 4,
    inner: 1.8,
    cut: shards(74, 6),
    painted: { deep: "#14404a", high: "#7ac07a", round: 40, depth: 0.7 },
  },
  {
    points: [
      -620, 300, -620, 176, -300, 140, 0, 130, 300, 140, 620, 176, 620, 300,
    ],
    colors: ["#255e54", "#2c6a50"],
    light: 0.62,
    outer: 3,
    inner: 1.8,
    cut: bricks(86, 70, 4),
    painted: { deep: "#123640", high: "#5aa072", round: 30, depth: 0.7 },
  },
]
