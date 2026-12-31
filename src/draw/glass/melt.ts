import type { Drop, Flow } from "./flow"
import type { Shape } from "./paintPart"
import { ellipse, limb, type Points } from "./shapes"

/*
 * Bits of flowing glass that more than one of the figures is made of.
 */

type More = Omit<Shape, "points" | "colors" | "flow"> & Omit<Flow, "drops">

const middleOf = (points: Points, drops: readonly Drop[]): string => {
  const mean = (axis: number) =>
    points.reduce((sum, value, i) => sum + (i % 2 === axis ? value : 0), 0) /
    (points.length / 2)
  const [middleX, middleY] = [mean(0), mean(1)]
  const farOf = ([x, y]: Drop) => Math.hypot(x - middleX, y - middleY)
  return drops.reduce((best, drop) =>
    farOf(drop) < farOf(best) ? drop : best,
  )[2]
}

/** One piece in which these colors run into each other. */
export const melt = (
  points: Points,
  drops: readonly Drop[],
  { seams, milk, streaks, way, fades, soft, ...shape }: More = {},
): Shape => ({
  points,
  // It is seen in one color until it is painted: that of its middle.
  colors: [middleOf(points, drops)],
  flow: { drops, seams, milk, streaks, way, fades, soft },
  ...shape,
})

/** The dark that eyes glow out of. */
export const dark = (points: Points, more: More = {}): Shape => {
  const across = points.filter((_, i) => i % 2 === 0)
  const down = points.filter((_, i) => i % 2 === 1)
  const middle = (Math.min(...across) + Math.max(...across)) / 2
  return melt(
    points,
    [
      [middle, Math.min(...down), "#0d0720", 0.4],
      [middle, Math.max(...down), "#3a2168", 0.55],
    ],
    { milk: 0, streaks: 0.5, ...more },
  )
}

/** A thin line of glass, that swells and ends in a point. */
export const wisp = (
  points: Points,
  thick: number,
  drops: readonly Drop[],
  more: More = {},
): Shape => {
  const count = points.length / 2
  const widths = Array.from({ length: count }, (_, i) =>
    Math.max(0.3, Math.sin((i / (count - 1)) * Math.PI) ** 0.7 * thick),
  )
  return melt(limb(points, widths), drops, { outer: 2.4, ...more })
}

/** What eyes say that are nothing but light. */
export type Glance = "calm" | "tired" | "fierce" | "hurt" | "wide" | "dazed"

type Ember = Readonly<{
  x: number
  y: number
  /** Half as wide and as high as it is. */
  a: number
  b: number
  /** Which way the other eye is. */
  inward: 1 | -1
  /** Its color, and that of its heart. */
  color: string
  heart?: string
}>

const spiral = (x: number, y: number, a: number, b: number): Points =>
  Array.from({ length: 13 }, (_, i) => {
    const turn = i * 0.95
    const far = 0.12 + (i / 12) * 0.95
    return [x + Math.cos(turn) * a * far, y + Math.sin(turn) * b * far]
  }).flat()

/** An eye that glows out of the dark, as the bellguard's do. */
export const ember = (
  { x, y, a, b, inward, color, heart = "#fffbe0" }: Ember,
  glance: Glance,
): Shape[] => {
  const way = (points: Points): Points =>
    points.map((value, i) => (i % 2 ? y + value * b : x + value * a * inward))
  const lit = (points: Points, light = 1.7): Shape =>
    melt(
      points,
      [
        [x + a * 0.15 * inward, y - b * 0.1, heart, light + 0.2],
        [x - a * inward, y + b, color, light],
        [x + a * inward, y + b, color, light],
        [x, y - b * 1.2, color, light * 0.85],
      ],
      { outer: 1.8, milk: 0, streaks: 0.4 },
    )
  const glow = melt(ellipse(x, y, a * 2, b * 1.9, 14), [[x, y, color, 0.62]], {
    outer: 0,
    soft: Math.min(a, b) * 2.6,
    milk: 0,
    streaks: 0.3,
  })
  switch (glance) {
    case "calm":
      return [
        glow,
        lit(
          way([
            -1, 0.35, -0.75, -0.62, 0.2, -0.72, 1, 0.12, 0.62, 0.66, -0.4, 0.78,
          ]),
        ),
      ]
    case "wide":
      return [glow, lit(ellipse(x, y, a * 1.2, b * 1.25, 14), 1.9)]
    case "tired":
      return [
        glow,
        lit(
          way([-1, 0.25, 0, -0.1, 1, -0.05, 0.75, 0.75, 0, 0.95, -0.7, 0.8]),
          1.3,
        ),
      ]
    case "fierce":
      return [
        glow,
        lit(
          way([
            -1.35, -1.1, -1.35, -1.1, -0.2, -0.5, 1.05, 0.2, 1.05, 0.2, 0.6,
            0.8, -0.35, 0.75, -1, 0,
          ]),
          1.9,
        ),
      ]
    case "hurt":
      return [
        glow,
        lit(
          limb(way([-1, -0.95, 0.1, -0.35, 0.85, 0, 0.1, 0.35, -1, 0.95]), [
            0.4,
            b * 0.24,
            b * 0.3,
            b * 0.24,
            0.4,
          ]),
        ),
      ]
    case "dazed":
      return [
        glow,
        lit(
          limb(
            spiral(x, y, a * 1.2, b * 1.2),
            [
              0.6, 1.1, 1.4, 1.7, 1.9, 2.1, 2.2, 2.2, 2.1, 1.9, 1.6, 1.2, 0.5,
            ].map((v) => v * a * 0.1),
          ),
          1.2,
        ),
      ]
  }
}
