import { disc } from "../../foes/pieces"
import type { Glass, Shape } from "../../glass/paintPart"
import { limb } from "../../glass/shapes"

/*
 * What the witch grows, cut from glass. A flower grows up from 0, 0. Its head is a
 * glove: a fist while it is shut, and a hand with four fingers when it is open.
 */

export const PETAL = ["#c065f5", "#a548e8", "#d78cff"]
const INSIDE = "#f3d2ff"
const LEAF = ["#3fae6a", "#2c8a5a"]
export const GLOW = "#d9ff7a"

const spot = (x: number, y: number, size: number): Shape =>
  disc(x, y, size, size, "#fff0c8", { light: 1.35, outer: 2.5 })

/** Two leaves at the root, which hide where it comes out. */
export const leaves: Glass = [
  {
    points: [-4, 2, -20, -22, -46, -30, -62, -22, -44, -8, -24, 4],
    colors: LEAF,
    cut: (x, y) => (y + x * 0.35 < -26 ? 0 : 1),
  },
  {
    points: [4, 2, 16, -26, 40, -40, 58, -36, 46, -14, 24, 4],
    colors: [LEAF[1], LEAF[0]],
    cut: (x, y) => (y - x * 0.45 < -36 ? 0 : 1),
  },
]

/** How long the stalk is painted, up to where the head sits on it. */
export const STALK = 78
export const stalk: Glass = [
  {
    points: limb([0, 4, 3, -26, -2, -54, 0, -STALK], [6.5, 5.5, 4.5, 4]),
    colors: ["#4cc07a"],
    light: 1.05,
    cut: (_, y) => Math.floor(y / 30),
  },
]

/** One of the small bells at the stalk. It hangs down from 0, 0. */
export const bell: Glass = [
  {
    points: [
      -6, -2, 6, -2, 12, 8, 13, 22, 19, 31, 9, 30, 0, 34, -9, 30, -19, 31, -13,
      22, -12, 8,
    ],
    colors: [PETAL[0], PETAL[2]],
    light: 1.1,
    cut: (_, y) => (y < 20 ? 0 : 1),
    outer: 4,
  },
  {
    points: limb([-8, 0, 0, -5, 8, 0], [4, 5, 4]),
    colors: [LEAF[0]],
    outer: 3,
  },
]

/** The green cup that the glove grows out of. */
const cup: Shape = {
  points: [-9, 6, 9, 6, 17, -8, 9, -14, 0, -9, -9, -14, -17, -8],
  colors: [LEAF[0]],
  outer: 4.5,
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
    colors: [PETAL[0], PETAL[2]],
    light: 1.12,
    cut: (x, y) => (Math.hypot(x, y + 34) < long * 0.62 ? 0 : 1),
    outer: 4.5,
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
  },
  {
    points: limb([-19, -20, -6, -27, 9, -24], [6.5, 7.5, 6]),
    colors: [PETAL[2]],
    outer: 4,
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
  },
  {
    points: [0, 4, 14, 20, 30, 18, 22, 4, 8, -4],
    colors: [PETAL[0]],
    light: 1.2,
    outer: 3.5,
  },
  disc(0, 0, 10, 10, "#ffe08a", { light: 1.5, outer: 4 }),
]

/** One firefly, seen from the side: it flies to the right, and is nearly all lamp. */
export const fly: Glass = [
  disc(-9, 2, 15, 11, GLOW, { light: 1.7, outer: 3 }),
  disc(9, -1, 6.5, 6, "#8a4fc0", { light: 1.1, outer: 3 }),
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
