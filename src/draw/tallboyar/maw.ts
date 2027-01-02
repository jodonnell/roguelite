import { DRAWERS } from "@/src/sim/foes/tallboyarBody"
import { line, ring, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { box, limb } from "../glass/shapes"
import { paintOf } from "./chest"
import { GOLD } from "./head"

/*
 * Each of his drawers has a mouth below its face, which nobody sees until it opens: a
 * chin that drops, keys for teeth, and an odd stocking for a tongue.
 */

const IVORY = "#f6ead0"
/** So deep it is, as it was painted. */
export const MAW_DEEP = 100

/** A tooth is the end of a key, and points up or down. */
const tooth = (x: number, i: number, wide: number, way: 1 | -1): Shape => {
  const long = (i % 3 === 1 ? 25 : 19) * way
  const half = wide / 2
  return {
    points: [
      x - half,
      -3 * way,
      x + half,
      -3 * way,
      x + half - 1,
      long * 0.62,
      x + half * 0.3,
      long * 0.62,
      x + half * 0.3,
      long,
      x - half + 1,
      long,
    ],
    colors: [i % 5 === 3 ? GOLD : IVORY],
    isSharp: true,
    light: 1.06,
    outer: 3.4,
    painted: {
      deep: "#a87c84",
      high: "#fffdf0",
      round: 5,
      strokes: [spot(ring(x - half * 0.2, long * 0.3, 2.6), "#5c3448")],
    },
  }
}

const rowOf = (half: number, way: 1 | -1): Shape[] => {
  const count = Math.max(4, Math.round((half * 2) / 38))
  const apart = (half * 2) / count
  return Array.from({ length: count }, (_, i) =>
    tooth(-half + (i + 0.5) * apart, i + (way > 0 ? 0 : 2), apart * 0.72, way),
  )
}

/** The dark behind it all, hung from its upper edge, with a light deep down in him. */
const throatOf = (half: number): Glass => [
  {
    points: [
      -half + 8,
      -14,
      half - 8,
      -14,
      half - 18,
      MAW_DEEP * 0.6,
      half - 34,
      MAW_DEEP + 8,
      -half + 34,
      MAW_DEEP + 8,
      -half + 18,
      MAW_DEEP * 0.6,
    ],
    colors: ["#3a1236", "#45163c", "#32102f"],
    light: 0.62,
    outer: 6,
    inner: 2,
    cut: (x, y) => Math.floor((x + 400) / 74) + (y > 48 ? 20 : 0),
    painted: {
      deep: "#16061e",
      high: "#8a3c5c",
      round: 26,
      strokes: [
        wash([-half * 0.5, 62, 0, 70, half * 0.5, 62], 26, 0.55, "#e8824a"),
      ],
    },
  },
]

/** A board that drops, with the lower teeth on it. It hangs from its upper edge. */
const chinOf = (half: number, i: number): Glass => {
  const { wood, panel, deep } = paintOf(i)
  return [
    ...rowOf(half - 34, -1),
    {
      points: [
        -half + 10,
        0,
        half - 10,
        0,
        half - 14,
        24,
        half - 42,
        42,
        half * 0.4,
        48,
        -half * 0.4,
        48,
        -half + 42,
        42,
        -half + 14,
        24,
      ],
      colors: wood,
      light: 0.84,
      outer: 6.5,
      cut: strips(0, 62),
      painted: {
        deep,
        high: "#ffe6b8",
        round: 14,
        strokes: [
          line([-half + 40, 24, 0, 34, half - 40, 24], 4, {
            paint: panel as `#${string}`,
            strength: 0.9,
          }),
        ],
      },
    },
  ]
}

/** An odd stocking, striped. It hangs from its leg, and its toe licks. */
const tongueOf = (long: number): Glass => [
  {
    points: limb(
      [0, -10, 0, long * 0.3, 0, long * 0.62, 0, long * 0.88, 0, long],
      [26, 27, 30, 28, 13],
    ),
    colors: ["#f08a86", "#ffd6b0"],
    light: 1.08,
    outer: 5,
    inner: 2.6,
    cut: (_, y) => Math.floor((y + 200) / 21),
    painted: {
      deep: "#8a2c5c",
      high: "#fff0d8",
      round: 15,
      strokes: [
        line([0, 0, 2, long * 0.5, 0, long * 0.84], 3, { strength: 0.4 }),
      ],
    },
  },
]
export const tongue = tongueOf(104)

const kept = new Map<string, Glass>()
const once = (key: string, make: () => Glass): Glass => {
  const known = kept.get(key) ?? make()
  kept.set(key, known)
  return known
}
const halfOf = (i: number) => (DRAWERS[i].right - DRAWERS[i].left) / 2

export const throatFor = (i: number) =>
  once(`throat ${halfOf(i)}`, () => throatOf(halfOf(i)))
export const teethFor = (i: number) =>
  once(`teeth ${halfOf(i)}`, () => rowOf(halfOf(i) - 26, 1))
export const chinFor = (i: number) =>
  once(`chin ${halfOf(i)} ${paintOf(i).panel}`, () => chinOf(halfOf(i), i))

/** All of it, to be painted before it is seen. */
export const maws: readonly Glass[] = [
  ...new Set(
    DRAWERS.flatMap((_, i) => [throatFor(i), teethFor(i), chinFor(i)]),
  ),
  tongue,
]

/**
 * The mouth of his own face, over his lip: who stands on that stands in it. It is half as
 * large as in the hall, and is measured from the lip, up.
 */
export const gullet: Glass = [
  {
    points: [
      -84, 4, -88, -30, -74, -68, -38, -88, 0, -92, 38, -88, 74, -68, 88, -30,
      84, 4,
    ],
    colors: ["#3a1236", "#45163c", "#32102f"],
    light: 0.62,
    outer: 5,
    inner: 1.6,
    cut: (x, y) => Math.floor((x + 400) / 44) + (y > -46 ? 20 : 0),
    painted: {
      deep: "#16061e",
      high: "#8a3c5c",
      round: 24,
      strokes: [wash([-36, -20, 0, -14, 36, -20], 22, 0.6, "#e8824a")],
    },
  },
]
/** The teeth that come down in it, from where his moustache is. */
export const upperTeeth: Glass = [
  {
    points: box(-74, -12, 148, 14),
    colors: ["#c87c6a"],
    light: 0.86,
    outer: 4,
    cut: strips(0, 37),
    painted: { deep: "#7a2c50", high: "#ffd0b0", round: 6 },
  },
  ...rowOf(72, 1),
]
