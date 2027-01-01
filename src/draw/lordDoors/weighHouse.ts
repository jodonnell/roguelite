import type { Glass } from "../glass/paintPart"
import { along, line, ring, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import { box, ellipse, limb } from "../glass/shapes"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * Hundredwight's door is a weight itself, with a ring to lift it by, which he once
 * did. Over it hang his scales: on one side there is a feather, and that is lower.
 */

const IRON = ["#5a6cc0", "#6476cc"]
const BRASS = "#e8a02e"
const MOON = "#ffe27a"
const NIGHT = "#1a0a2c"
const brass = { deep: "#8a2f4c", high: "#fff0a0", round: 7 }

const rivets = (points: readonly number[], count: number) =>
  along(points, count, (x, y) => spot(ring(x, y, 5), "#c4dcff"))

/** A pan of the scales, and what it hangs from. */
const pan = (x: number, y: number) => [
  ...[-30, 0, 30].map((aside) => ({
    points: limb([x, -462, x + aside, y], [1.6]),
    colors: [BRASS],
    light: 1,
    outer: 2.4,
  })),
  {
    points: [x - 40, y - 4, x + 40, y - 4, x + 24, y + 20, x - 24, y + 20],
    colors: [BRASS],
    light: 1.1,
    outer: 5,
    painted: brass,
  },
]

const STEEL = { deep: "#2c2a5c", high: "#e8f0ff", round: 10, hatch: 0.1 }

/** A weight, dropped by one who wanted to be lighter, or heavier. */
const weight: Glass = [
  {
    points: limb([-11, -50, -11, -66, 11, -66, 11, -50], [7, 7, 7, 7]),
    colors: ["#7a84a8"],
    light: 0.75,
    outer: 4,
  },
  {
    points: [-34, 0, -26, -44, -14, -52, 14, -52, 26, -44, 34, 0],
    colors: ["#5c6890", "#6a76a0"],
    light: 0.72,
    outer: 5.5,
    cut: strips(0, 36),
    painted: {
      ...STEEL,
      strokes: [line([-16, -28, -6, -14, 4, -26, 14, -14], 3.4)],
    },
  },
  {
    points: [28, 0, 40, -10, 58, -6, 62, 0],
    colors: ["#5a5474"],
    light: 0.6,
    outer: 4,
  },
]

export const weighHouse: Gate = {
  sign: weight,
  leaves: [
    leafOf({
      colors: IRON,
      light: 0.86,
      cut: strips(Math.PI / 2, 132),
      inner: 5,
      painted: {
        deep: "#2c1a6a",
        high: "#c4dcff",
        round: 30,
        hatch: 0.16,
        strokes: [
          ...rivets([-88, -24, -88, -290], 6),
          ...rivets([88, -24, 88, -290], 6),
          wash([-60, -340, 0, -368, 60, -340], 24, 0.4, "light"),
          wash([-90, -150, 0, -140, 90, -150], 20, 0.4),
        ],
      },
    }),
    {
      // One long brow, and it hasn't been raised for years.
      points: [-80, -286, 0, -262, 80, -286, 84, -262, 0, -234, -84, -262],
      colors: ["#3c4a9c"],
      isSharp: true,
      light: 0.9,
      outer: 6,
      painted: { deep: "#1c1050", high: "#90a8f0", round: 10 },
    },
    {
      points: [-74, -254, 0, -230, 74, -254, 66, -206, 0, -200, -66, -206],
      colors: [NIGHT],
      light: 0.5,
      outer: 5,
    },
    {
      points: ellipse(0, -112, 62),
      colors: ["#26307c"],
      light: 0.75,
      outer: 6,
      painted: { deep: "#120a3c", high: "#5a6cc0", round: 12 },
    },
    {
      // The moon that he has on his belly
      points: [
        8, -164, -28, -152, -46, -118, -36, -80, 0, -62, 34, -72, 6, -84, -8,
        -112, 0, -144,
      ],
      colors: [MOON],
      light: 1.35,
      outer: 5,
      painted: { deep: "#d08030", high: "#fffbe0", round: 13 },
    },
    ...onBothSides({
      points: box(14, -40, 76, 17),
      colors: [BRASS],
      isSharp: true,
      light: 1,
      outer: 5,
      painted: brass,
    }),
  ],
  eyes: [
    { x: -36, y: -223, size: 14 },
    { x: 36, y: -223, size: 14 },
  ],
  gaze: ["#ffd23c", "#fffbc8"],
  frame: [
    ...onBothSides({
      points: limb(
        ring(0, -492, 34, 34, -Math.PI / 2, Math.PI / 2).slice(0, 26),
        [11],
      ),
      colors: [BRASS],
      light: 1.15,
      outer: 6,
      painted: brass,
    }),
    frameOf(["#46529c", "#3e4a92", "#505cac"], {
      deep: "#1c1050",
      high: "#b0c4ff",
    }),
    {
      points: [-132, -474, 0, -452, 132, -446, 132, -432, 0, -434, -132, -460],
      colors: [BRASS],
      light: 1.1,
      outer: 5.5,
      cut: strips(0, 66),
      painted: brass,
    },
    {
      points: [0, -474, 22, -440, 0, -410, -22, -440],
      colors: [MOON],
      isSharp: true,
      light: 1.2,
      outer: 5,
      painted: brass,
    },
    ...pan(-118, -330),
    ...pan(118, -290),
    {
      // The hundredweight
      points: [-138, -334, -132, -366, -104, -366, -98, -334],
      colors: IRON,
      isSharp: true,
      light: 1.05,
      outer: 5,
      painted: { deep: "#2c1a6a", high: "#c4dcff", round: 8 },
    },
    {
      // The feather
      points: [94, -302, 100, -322, 124, -340, 144, -342, 138, -322, 116, -300],
      colors: ["#fff6f0"],
      light: 1.2,
      outer: 4.5,
      painted: {
        deep: "#a088c8",
        high: "#fffdf6",
        round: 8,
        strokes: [line([98, -300, 118, -320, 140, -338], 3)],
      },
    },
  ],
  light: ["#a8c8ff", "#d8e8ff", "#80a0f8"],
  shade: [
    -70, 0, -62, -120, -104, -112, -104, -136, -56, -146, -46, -160, -16, -160,
    -24, -176, -18, -194, 0, -202, 18, -194, 24, -176, 16, -160, 46, -160, 56,
    -146, 104, -136, 104, -112, 62, -120, 70, 0,
  ],
  peers: [
    [-9, -182],
    [9, -182],
  ],
  slab: ["#3e4a92", "#46529c"],
}
