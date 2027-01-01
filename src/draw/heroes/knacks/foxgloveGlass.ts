import { disc } from "../../foes/pieces"
import { line, wash } from "../../glass/brush"
import type { Glass, Shape } from "../../glass/paintPart"
import { limb } from "../../glass/shapes"

/*
 * What the witch grows, cut from glass. A flower grows up from 0, 0. Its head is a
 * glove: a fist while it is shut, and a hand with four fingers when it is open.
 */

/**
 * As magenta as her hat, and never the pale violet that edges a foe. The last is the lightest.
 */
export const PETAL = ["#c246ae", "#9a3494", "#ec86cc"]
const PETALLED = { deep: "#4c0e70", high: "#ff9ade" }
const GREEN = { deep: "#0e4a50", high: "#c0f098" }
const INSIDE = "#ffe2c4"
const LEAF = ["#3fae6a", "#2c8a5a"]
export const GLOW = "#d9ff7a"

const spot = (x: number, y: number, size: number): Shape =>
  disc(x, y, size, size, "#fff0c8", { light: 1.35, outer: 2.5, painted: {} })

/** Two leaves at the root, which hide where it comes out. */
export const leaves: Glass = [
  {
    points: [-4, 2, -20, -22, -46, -30, -62, -22, -44, -8, -24, 4],
    colors: LEAF,
    painted: {
      ...GREEN,
      strokes: [
        line([-10, -2, -34, -16, -56, -21], 2),
        line([-24, -11, -30, -20, -38, -24], 1.4),
        line([-30, -14, -38, -9, -44, -11], 1.4),
      ],
    },
  },
  {
    points: [4, 2, 16, -26, 40, -40, 58, -36, 46, -14, 24, 4],
    colors: LEAF,
    painted: {
      ...GREEN,
      strokes: [
        line([10, -2, 32, -20, 53, -32], 2),
        line([22, -12, 25, -24, 33, -31], 1.4),
        line([29, -17, 38, -16, 46, -20], 1.4),
      ],
    },
  },
]

/** A boot for a flower. It stands on 0, 0 and points right, like the other one. */
export const boot: Glass = [
  {
    points: [
      -12, -40, 10, -40, 11, -20, 22, -14, 28, -4, 26, 2, -13, 2, -14, -16,
    ],
    colors: ["#c8823a"],
    light: 1.15,
    outer: 4.5,
    painted: {
      deep: "#5a2450",
      high: "#ffdf9a",
      round: 12,
      strokes: [
        line([2, -30, 10, -28], 2.4, { paint: "#fff0c8" }),
        line([3, -22, 12, -19], 2.4, { paint: "#fff0c8" }),
        line([-13, -3, 27, -3], 3, { strength: 0.8 }),
      ],
    },
  },
  {
    // A turned-down top, as green as a leaf.
    points: [-16, -44, 14, -44, 13, -33, -15, -33],
    colors: [LEAF[0]],
    outer: 3.5,
    painted: GREEN,
  },
]

/** How long the stalk is painted, up to where the head sits on it. */
export const STALK = 78
export const stalk: Glass = [
  {
    points: limb([0, 4, 3, -26, -2, -54, 0, -STALK], [6.5, 5.5, 4.5, 4]),
    colors: ["#4cc07a"],
    light: 1.05,
    painted: {
      ...GREEN,
      strokes: [line([-1, 0, 1, -28, -3, -54, -1, -74], 1.4)],
    },
  },
]

/** One of the small bells at the stalk. It hangs down from 0, 0. */
export const bell: Glass = [
  {
    points: [
      -6, -2, 6, -2, 12, 8, 13, 22, 19, 31, 9, 30, 0, 34, -9, 30, -19, 31, -13,
      22, -12, 8,
    ],
    colors: [PETAL[0]],
    light: 1.1,
    outer: 4,
    painted: {
      ...PETALLED,
      strokes: [
        line([-5, 3, -7, 18, -8, 28], 1.4),
        line([5, 3, 7, 18, 8, 28], 1.4),
        line([-16, 28, 0, 30, 16, 28], 2.4, { paint: "light" }),
      ],
    },
  },
  {
    points: limb([-8, 0, 0, -5, 8, 0], [4, 5, 4]),
    colors: [LEAF[0]],
    outer: 3,
    painted: GREEN,
  },
]

/** The green cup that the glove grows out of. */
const cup: Shape = {
  points: [-9, 6, 9, 6, 17, -8, 9, -14, 0, -9, -9, -14, -17, -8],
  colors: [LEAF[0]],
  outer: 4.5,
  painted: {
    ...GREEN,
    strokes: [line([0, 4, 0, -7], 1.6), line([-7, 3, -9, -9], 1.4)],
  },
}

const finger = (turn: number, long: number, thick: number): Shape => {
  const at = (far: number) => [Math.sin(turn) * far, -34 - Math.cos(turn) * far]
  return {
    points: [
      ...limb(
        [...at(4), ...at(long * 0.6), ...at(long)],
        [thick, thick * 1.05, thick * 0.62],
      ),
    ],
    colors: [PETAL[0]],
    light: 1.12,
    outer: 4.5,
    painted: {
      ...PETALLED,
      strokes: [
        line([...at(long * 0.45), ...at(long * 0.95)], 1.5),
        wash([...at(12), ...at(24)], 12, 0.4),
      ],
    },
  }
}

/** Open: a hand held up, as if to catch a ball. */
export const hand: Glass = [
  finger(-1.32, 37, 8.5),
  finger(-0.62, 45, 8.5),
  finger(-0.13, 50, 9),
  finger(0.36, 47, 8.5),
  finger(0.86, 40, 8),
  {
    points: [
      -12, -4, 12, -4, 24, -22, 27, -40, 12, -52, -10, -53, -26, -42, -24, -22,
    ],
    colors: [PETAL[1], PETAL[0], INSIDE],
    cut: (x, y) => (Math.hypot(x, y + 34) < 15 ? 2 : x < 0 ? 0 : 1),
    light: 1.15,
    painted: {
      ...PETALLED,
      strokes: [
        line([-9, -44, -4, -33, -8, -24], 1.4),
        line([8, -44, 4, -34, 9, -25], 1.4),
      ],
    },
  },
  spot(-15, -40, 3.6),
  spot(15, -43, 3.2),
  spot(17, -27, 3.4),
  spot(-14, -23, 3),
  cup,
]

/** Shut: a fist, or a bud. The thumb lies over the fingers. */
export const fist: Glass = [
  {
    points: [
      -10, -4, 10, -4, 21, -18, 23, -38, 14, -50, 0, -54, -14, -50, -23, -38,
      -20, -18,
    ],
    colors: [PETAL[1], PETAL[0], PETAL[1], PETAL[0]],
    cut: (x, y) => (y > -21 ? 4 : Math.floor((x + 24) / 12)),
    painted: {
      ...PETALLED,
      strokes: [
        line([-14, -8, 0, -5, 14, -8], 1.4),
        line([-18, -44, 0, -49, 16, -45], 3, { paint: "light", strength: 0.6 }),
      ],
    },
  },
  {
    points: limb([-19, -20, -6, -27, 9, -24], [6.5, 7.5, 6]),
    colors: [PETAL[2]],
    outer: 4,
    painted: PETALLED,
  },
  spot(-12, -11, 2.8),
  spot(11, -12, 2.6),
  cup,
]

/** A seed with two wings, which spins as it flies. */
export const seed: Glass = [
  {
    points: [0, -4, -14, -20, -30, -18, -22, -4, -8, 4],
    colors: [PETAL[2]],
    light: 1.2,
    outer: 3.5,
    painted: { ...PETALLED, strokes: [line([-6, -2, -16, -9, -25, -14], 1.5)] },
  },
  {
    points: [0, 4, 14, 20, 30, 18, 22, 4, 8, -4],
    colors: [PETAL[0]],
    light: 1.2,
    outer: 3.5,
    painted: { ...PETALLED, strokes: [line([6, 2, 16, 9, 25, 14], 1.5)] },
  },
  disc(0, 0, 10, 10, "#ffe08a", {
    light: 1.5,
    outer: 4,
    painted: { deep: "#c0701e", high: "#fffbe0" },
  }),
]

/** One firefly, seen from the side: it flies to the right, and is nearly all lamp. */
export const fly: Glass = [
  disc(-9, 2, 15, 11, GLOW, {
    light: 1.7,
    outer: 3,
    painted: { deep: "#78c83a", high: "#ffffe8", depth: 0.7 },
  }),
  disc(9, -1, 6.5, 6, "#8a4fc0", { light: 1.1, outer: 3, painted: PETALLED }),
]
export const flyWing: Glass = [
  {
    points: [0, 0, -8, -8, -20, -17, -24, -10, -10, 0],
    colors: ["#e8fff0"],
    light: 1.4,
    outer: 2,
  },
]

/** What lies on the lantern while nobody is in it. */
export const darkLantern: Glass = [
  {
    points: [114, 16, 114, 54, 90, 58, 74, 49, 74, 21, 90, 12],
    colors: ["#3a4a5e", "#32405a"],
    light: 0.5,
    outer: 4,
    cut: (_, y) => Math.floor((y - 28) / 14),
  },
]
