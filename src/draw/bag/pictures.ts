import { line, ring, wash } from "../glass/brush"
import { fan, strips } from "../glass/cuts"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { DARK, pane, starOf } from "../finds/look"

/*
 * What finds put into a room, in glass. Each is as large as it is shown there, and
 * its 0, 0 is where the rules have it.
 */

/** Of steam: they lie side by side and make a cloud. */
export const PUFF_SIZE = 46
export const puff: Glass = [
  pane(
    [
      -46, 16, -44, -6, -28, -14, -20, -34, 4, -38, 20, -24, 38, -20, 46, 0, 38,
      18, 14, 26, -14, 24, -30, 30,
    ],
    ["#b4f6f0", "#dcfffb", "#98e8e6"],
    { cut: strips(0.35, 34), light: 1.05, outer: 2.6, inner: 1.4 },
  ),
]

/** A tongue of cold fire that stands on 0, 0. */
export const coldFlame: Glass = [
  pane(
    [0, 0, -17, -10, -16, -30, -4, -46, 4, -72, 12, -46, 18, -28, 15, -9],
    ["#6aa8ff", "#8ac0ff", "#5a94f4"],
    { cut: fan(0, -10, 5), light: 1.15, outer: 4, inner: 2 },
  ),
  pane([0, -6, -7, -16, 1, -42, 8, -16], "#eaf6ff", { light: 1.5, outer: 2 }),
]

/** Runs to the right, with its tail behind it. */
export const comet: Glass = [
  pane(
    [
      2, -16, -34, -30, -22, -14, -62, -10, -34, 0, -58, 14, -20, 14, -28, 28,
      4, 16,
    ],
    ["#5ac8ff", "#8ae0ff", "#48aef0"],
    { isSharp: true, cut: strips(1.4, 13), outer: 4, inner: 2, light: 1.15 },
  ),
  pane(starOf(6, 0, 27, 18, 7), ["#ffffff", "#e4f6ff"], {
    isSharp: true,
    cut: fan(6, 0, 7),
    light: 1.45,
    outer: 4,
    inner: 1.6,
  }),
  pane(ellipse(12, -5, 3, 4.5), DARK, { light: 0.4, outer: 0 }),
  pane(ellipse(22, -4, 2.6, 4), DARK, { light: 0.4, outer: 0 }),
  pane(ellipse(18, 7, 4.5, 4), "#ffa8c0", { light: 1.3, outer: 1.5 }),
]

/** Flies to the right. */
export const bee: Glass = [
  pane(ellipse(-5, -12, 6, 10, 12), "#f0fbff", { light: 1.4, outer: 2.6 }),
  pane(ellipse(4, -12, 6, 10, 12), "#dcf4ff", { light: 1.4, outer: 2.6 }),
  pane(ellipse(0, 0, 16, 11, 16), ["#ffd23e", "#4a3420", "#ffd23e"], {
    cut: (x) => Math.floor((x + 16) / 7),
    light: 1.35,
    outer: 3.4,
    inner: 1.6,
  }),
  pane(ellipse(10, -2, 2.6, 3), DARK, { light: 0.4, outer: 0 }),
]

/** About to burst. */
export const egg: Glass = [
  pane(ellipse(0, 0, 18, 23, 18), ["#ffcb3a", "#ffdf6a", "#ffbe2a"], {
    cut: strips(0.5, 15),
    light: 1.5,
    outer: 4,
    inner: 2,
  }),
  pane(ellipse(-6, -8, 4, 6), "#fffbe0", { light: 1.8, outer: 0 }),
]

/** As long as it can get, from the mouth at 0, 0 to the right. */
export const FLAME_LENGTH = 430
export const flame: Glass = [
  pane(
    [
      0, 0, 46, -26, 110, -40, 170, -66, 220, -52, 290, -76, 330, -48, 400, -62,
      392, -34, 430, -8, 396, 14, 412, 48, 336, 44, 300, 72, 226, 52, 160, 64,
      106, 38, 44, 24,
    ],
    ["#7ad83e", "#9be84e", "#5cc83a"],
    { cut: fan(-60, 0, 26, [150, 250, 350]), light: 1.2, inner: 3 },
  ),
  pane(
    [
      14, 0, 90, -18, 170, -32, 240, -26, 310, -38, 366, -14, 330, 6, 344, 26,
      250, 28, 170, 32, 90, 18,
    ],
    ["#e8ff7a", "#f6ffb0", "#d8f85e"],
    { cut: strips(0.3, 52), light: 1.55, outer: 4, inner: 2.4 },
  ),
]

/** A blow that goes all around: a third of a circle as wide as `SLASH_REACH`. */
export const SLASH_REACH = 165
const arcTo = (count: number, far: number, thin: number) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const part = i / count
    const way = (part - 0.5) * 2.2
    const at = far - thin * Math.sin(part * Math.PI)
    return [Math.cos(way) * at, Math.sin(way) * at]
  })
export const slash: Glass = [
  pane(
    [
      ...arcTo(12, SLASH_REACH, 0),
      ...arcTo(12, SLASH_REACH, 46).toReversed(),
    ].flat(),
    ["#a88aff", "#c8b4ff", "#8a68f4"],
    {
      isSharp: true,
      cut: (x, y) => Math.floor((Math.atan2(y, x) + 2) * 4),
      light: 1.35,
      outer: 5,
      inner: 2.4,
    },
  ),
]

/** What comes out of a chest: a cloth that is tied around something. */
export const bundle: Glass = [
  pane(limb([-8, -52, -28, -72, -40, -62], [7, 11, 5]), "#c89aff", {
    light: 1.2,
    outer: 4.5,
  }),
  pane(limb([8, -52, 26, -76, 42, -70], [7, 11, 5]), "#b484f8", {
    light: 1.2,
    outer: 4.5,
  }),
  pane(
    [-10, -50, -38, -34, -44, -14, -32, 0, 32, 0, 44, -14, 38, -34, 10, -50],
    ["#8a5ae0", "#a474f0", "#7a4cd0"],
    { cut: fan(0, -54, 11), light: 1.15, outer: 5, inner: 2.4 },
  ),
  pane(starOf(-18, -20, 9, 4, 5), "#ffd95e", {
    isSharp: true,
    light: 1.5,
    outer: 2.4,
  }),
  pane(starOf(16, -14, 8, 3.6, 5), "#ffd95e", {
    isSharp: true,
    light: 1.5,
    outer: 2.4,
  }),
  pane(starOf(4, -32, 6, 3, 5), "#fff0b0", {
    isSharp: true,
    light: 1.5,
    outer: 2,
  }),
  pane(ellipse(0, -51, 12, 8), "#ffd45a", { light: 1.35, outer: 4 }),
]

/** Hangs in a room that is worth more until it is down. */
export const SUN_SIZE = 74
export const sun: Glass = [
  pane(starOf(0, 0, 104, 84, 16), ["#ff9a4a", "#ffb45e", "#f4883e"], {
    isSharp: true,
    cut: fan(0, 0, 16),
    light: 1.2,
    outer: 5,
    inner: 2.4,
    painted: { deep: "#b8487c", high: "#ffe89a", round: 18, relief: 0.6 },
  }),
  pane(ellipse(0, 0, SUN_SIZE, SUN_SIZE), ["#ffc65a", "#ffd878", "#ffb84c"], {
    cut: (_, y) => Math.floor((y + SUN_SIZE) / 38),
    light: 1.5,
    outer: 5,
    inner: 3,
    painted: {
      deep: "#f07c58",
      high: "#fffbd0",
      round: 44,
      relief: 0.6,
      // It is a good deal sleepier than at noon.
      strokes: [
        line([-36, -8, -24, 0, -12, -8], 4.5, { paint: "#8a3c5c" }),
        line([12, -8, 24, 0, 36, -8], 4.5, { paint: "#8a3c5c" }),
        line([-14, 24, 0, 32, 14, 24], 4.5, { paint: "#8a3c5c" }),
      ],
    },
  }),
]

/** What carries a foe up, behind its back. */
const MOON_SIZE = 58
export const moon: Glass = [
  pane(ellipse(0, 0, MOON_SIZE, MOON_SIZE), ["#dfe4ff", "#f0eed8"], {
    cut: (x, y) => (x * 0.4 + y > 14 ? 1 : 0),
    light: 1.3,
    outer: 4,
    inner: 2.4,
    painted: {
      deep: "#6c78d8",
      high: "#fffff0",
      round: 36,
      strokes: [
        wash(ring(-26, -24, 9, 7), 5, 0.35),
        wash(ring(24, 26, 11, 8), 5, 0.35),
        wash(ring(26, -28, 5, 4), 4, 0.3),
      ],
    },
  }),
]

const OAK = { deep: "#6c2c48", high: "#ffdf98" }
/** It turns around its middle as it flies. */
export const chair: Glass = [
  ...[
    [-15, 4, -19, 32],
    [15, 4, 19, 32],
  ].map((points) =>
    pane(limb(points, [4, 3]), "#c87c34", {
      outer: 3.5,
      painted: { ...OAK, round: 4 },
    }),
  ),
  pane(
    limb([-15, 2, -20, -20, -12, -36, 0, -40, 12, -36, 20, -20, 15, 2], [4]),
    "#d88c3c",
    { outer: 3.5, painted: { ...OAK, round: 4 } },
  ),
  pane(limb([0, 0, 0, -36], [3, 3]), "#e8a04c", {
    outer: 3,
    painted: { ...OAK, round: 3 },
  }),
  pane([-22, -4, 22, -4, 21, 8, -21, 8], "#b84c80", {
    outer: 4,
    painted: { deep: "#54206c", high: "#ffb4cc", round: 6 },
  }),
]

const LEATHER = { deep: "#14485c", high: "#c4f8b8" }
/** Hops to the right, with its mouth so far open. */
const purseWith = (open: number): Glass => [
  pane(
    [-25, 0, 25, 0, 31, 14, 20, 27, -20, 27, -31, 14],
    ["#349a78", "#46b48c"],
    {
      cut: strips(0, 22),
      outer: 4,
      inner: 2,
      painted: {
        ...LEATHER,
        round: 14,
        strokes: [line([-18, 14, 0, 19, 20, 13], 2)],
      },
    },
  ),
  pane([-23, -2 - open, 25, -2 - open, 25, 4, -23, 4], "#34143c", {
    light: 0.5,
    isSharp: true,
    outer: 2,
  }),
  pane(
    [
      -22, 3, -16, -5, -10, 3, -4, -5, 2, 3, 8, -5, 14, 3, 20, -5, 26, 3, 26, 6,
      -22, 6,
    ],
    "#fff8dc",
    { isSharp: true, light: 1.4, outer: 2 },
  ),
  pane(
    [
      [-26, -2],
      [-29, -14],
      [-17, -26],
      [4, -29],
      [23, -23],
      [31, -11],
      [28, -2],
    ].flatMap(([x, y]) => [x, y - open]),
    ["#3fae84", "#349a78"],
    {
      cut: strips(0, 26),
      outer: 4,
      inner: 2,
      painted: { ...LEATHER, round: 13 },
    },
  ),
  pane(ellipse(2, -31 - open, 5, 4), "#ffcf4a", { outer: 3 }),
  ...lampEye(
    {
      x: 13,
      y: -14 - open,
      size: 7,
      color: "#ffd84e",
      high: "#fffbd0",
      inward: 1,
      dark: "#143440",
    },
    open > 4 ? "wide" : "calm",
  ),
]
export const purse = purseWith(0)
export const bitingPurse = purseWith(15)

/** Worn on a head, whose top is at 0, 0. */
export const headCrown: Glass = [
  pane(
    [
      -31, 2, -34, -20, -24, -13, -17, -32, -8, -14, 1, -37, 9, -14, 19, -31,
      25, -12, 34, -20, 31, 2,
    ],
    ["#f4ecd4", "#e4f4ec", "#fff4dc"],
    {
      isSharp: true,
      light: 1.3,
      cut: strips(0.3, 17),
      outer: 4,
      inner: 2,
      painted: {
        deep: "#8a84c8",
        high: "#fffff0",
        round: 10,
        // One can hear it crack already.
        strokes: [line([-9, -12, -4, -7, -8, -2, -3, 3], 2)],
      },
    },
  ),
  pane([-33, -3, 0, 2, 33, -3, 32, 8, 0, 13, -32, 8], ["#f0b03c", "#ffcc54"], {
    cut: strips(0, 17),
    outer: 4,
    inner: 2,
    painted: { deep: "#8a3c5c", high: "#fff4a8", round: 6 },
  }),
]
