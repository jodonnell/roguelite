import type { Glass } from "../glass/paintPart"
import { between, line, ring, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import { ellipse, limb } from "../glass/shapes"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * The eiderdowager's door is a quilt, buttoned up to her chin, for it is late and she
 * isn't at home to anybody. Her feathers lie around it, so that nothing slams.
 */

const PATCHES = [
  "#e89ad0",
  "#b48af0",
  "#74b8f0",
  "#ead8c8",
  "#48d8b8",
  "#f0d060",
]
const LILAC = ["#b898e8", "#c4a4f0"]
const WHITE = ["#f0eaf6", "#fff6f0"]
const GOLD = "#ffc83e"
const TEAL = "#40e0c0"
const PATCH = 47

const diamonds = (x: number, y: number) => {
  const one = strips(Math.PI / 4, PATCH)(x, y)
  const other = strips(-Math.PI / 4, PATCH)(x, y)
  return (one - 1900) * 211 + other - 1900
}

/** Feathers around the arch, those at its foot first, so that the top ones lie over them. */
const feathers = onBothSides(
  ...Array.from({ length: 9 }, (_, i) => {
    const turn = (i / 8) * (Math.PI / 2)
    const isUp = i > 3
    const swing = isUp ? ((i - 3) / 5) * (Math.PI / 2) : 0
    const x = 118 * Math.cos(swing)
    const y = isUp ? -290 - 122 * Math.sin(swing) : -40 - i * 66
    const way = -0.55 - turn * 0.72
    const long = i === 8 ? 64 : 58
    const to = {
      x: Math.min(142, x + Math.cos(way) * long),
      y: y + Math.sin(way) * long,
    }
    return {
      points: limb(
        [x - 8, y + 26, (x + to.x) / 2, (y + to.y) / 2, to.x, to.y],
        [13, 21, 9],
      ),
      colors: WHITE,
      light: 0.96,
      outer: 5,
      painted: {
        deep: "#8a70c0",
        high: "#fffdf6",
        round: 14,
        hatch: 0.12,
        strokes: [
          line([x - 4, y + 18, (x + to.x) / 2, (y + to.y) / 2, to.x, to.y], 3, {
            paint: "#9a80c8",
          }),
        ],
      },
    }
  }),
)

const buttons = [-150, -104, -58, -14].map((y) => ({
  points: ellipse(0, y, 13),
  colors: [TEAL],
  light: 1.15,
  outer: 4.5,
  painted: {
    deep: "#1a5a90",
    high: "#d8fff0",
    round: 6,
    strokes: [-4, 4].flatMap((x) => [
      spot(ring(x, y - 3, 2), "#10204a"),
      spot(ring(x, y + 4, 2), "#10204a"),
    ]),
  },
}))

/** A slipper: whoever wore it left on tiptoe, and in a hurry. */
const slipper: Glass = [
  {
    points: [
      -46, 0, -48, -9, -16, -11, -8, -30, 12, -38, 32, -26, 52, -36, 50, -12,
      40, 0,
    ],
    colors: ["#5a88b8", "#4a74a8"],
    light: 0.72,
    outer: 5,
    cut: strips(0, 30),
    painted: {
      deep: "#24285c",
      high: "#dcf0ff",
      round: 11,
      hatch: 0.12,
      strokes: [line([-6, -28, 4, -18, 8, -4], 3.4, { paint: "#1c1c48" })],
    },
  },
  {
    points: ellipse(10, -38, 11),
    colors: ["#f0e6f0"],
    light: 0.85,
    outer: 4,
    painted: { deep: "#9080b8", high: "#ffffff", round: 6, hatch: 0.12 },
  },
]

export const dryingLoft: Gate = {
  sign: slipper,
  leaves: [
    leafOf({
      colors: PATCHES,
      light: 0.86,
      cut: diamonds,
      inner: 3.4,
      painted: {
        deep: "#4a2c90",
        high: "#fff0f0",
        round: 26,
        hatch: 0.1,
        strokes: between(
          [-106, -170, 0, -148, 106, -170],
          [-106, -20, 0, 0, 106, -20],
          3,
          (points) => wash(points, 14, 0.3),
        ),
      },
    }),
    // Her bonnet, of which each curl was set by hand
    {
      points: [
        -78, -238, -84, -290, -56, -338, 0, -356, 56, -338, 84, -290, 78, -238,
      ],
      colors: LILAC,
      light: 1,
      outer: 6.5,
      cut: strips(0, 40),
      painted: { deep: "#4a2c90", high: "#f4e4ff", round: 30, hatch: 0.12 },
    },
    {
      points: ellipse(0, -232, 74, 62),
      colors: [WHITE[1]],
      light: 1.08,
      outer: 6.5,
      painted: { deep: "#a088c8", high: "#fffdf6", round: 34, hatch: 0.1 },
    },
    ...[-72, -44, -15, 15, 44, 72].map((x) => ({
      points: ellipse(x, -282 + Math.abs(x) * 0.36, 17),
      colors: LILAC,
      light: 1.12,
      outer: 4.5,
      painted: { deep: "#6a48b0", high: "#fdf4ff", round: 10 },
    })),
    {
      points: [0, -232, 26, -212, 18, -186, 0, -166, -18, -186, -26, -212],
      colors: ["#f8a832"],
      light: 1.15,
      outer: 5.5,
      painted: {
        deep: "#b04c30",
        high: "#fff0a0",
        round: 14,
        strokes: [line([-20, -206, 0, -198, 20, -206], 4)],
      },
    },
    ...onBothSides({
      points: ellipse(37, -236, 27),
      colors: [GOLD],
      light: 1.1,
      outer: 4.5,
      painted: { deep: "#a0582a", high: "#fff8dc", round: 5 },
    }),
    ...onBothSides({
      points: ellipse(37, -236, 20),
      colors: ["#2a1450"],
      light: 0.6,
      outer: 3,
    }),
    ...buttons,
  ],
  eyes: [
    { x: -37, y: -236, size: 14 },
    { x: 37, y: -236, size: 14 },
  ],
  gaze: ["#ffc030", "#fff8b0"],
  frame: [
    frameOf(["#8a70c8", "#7c60bc", "#9880d4"], {
      deep: "#2c1a60",
      high: "#e8d8ff",
    }),
    ...feathers,
    {
      points: [
        -52, -432, -66, -506, -34, -476, -22, -524, 0, -484, 0, -484, 22, -524,
        34, -476, 66, -506, 52, -432,
      ],
      colors: [GOLD, "#ffd660"],
      isSharp: true,
      light: 1.15,
      outer: 6,
      cut: strips(0, 26),
      painted: {
        deep: "#a0582a",
        high: "#fff8dc",
        round: 12,
        strokes: [spot(ring(0, -454, 9), TEAL)],
      },
    },
  ],
  light: ["#ff9cd0", "#ffb8c8", "#d490ff"],
  shade: [
    -96, 0, -104, -34, -90, -84, -98, -128, -60, -100, -30, -98, -6, -112, -4,
    -150, 10, -182, 8, -204, 22, -192, 32, -208, 42, -192, 56, -204, 54, -180,
    66, -160, 94, -148, 64, -134, 56, -108, 66, -60, 54, 0,
  ],
  peers: [
    [22, -166],
    [42, -166],
  ],
  slab: ["#7c60bc", "#8a70c8"],
}
