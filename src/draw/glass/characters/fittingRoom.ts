import { bricks, fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const PAPER = ["#5a3a78", "#64427f", "#52346e", "#6a4a86"]
const WALNUT = ["#6a4a4c", "#604244", "#745256"]
const BRASS = ["#d89c3a", "#e8b04a"]
const VELVET = ["#2f7f86", "#28707a", "#388e92"]
const LINEN = ["#b8a888", "#a89878", "#c4b494"]
const WIDE = 3840

/** Between the mirrors, held back by a cord. */
const CURTAINS = [168, 678, 1194, 1710]
const curtain = (cut: Cutter, x: number) => {
  cut(
    [
      x - 58,
      250,
      x + 58,
      250,
      x + 44,
      480,
      x + 14,
      640,
      x + 30,
      806,
      x + 52,
      936,
    ].concat([x - 52, 936, x - 30, 806, x - 14, 640, x - 44, 480]),
    {
      colors: VELVET,
      light: 0.46,
      unlit: 0.62,
      cut: strips(0, 25),
      inner: 2.6,
    },
  )
  cut(box(x - 26, 630, 52, 20), { colors: BRASS, light: 0.6, lead: 4 })
  cut(limb([x + 18, 646, x + 26, 690], [4, 9]), {
    colors: BRASS,
    light: 0.54,
    lead: 3,
  })
}

/** Dummies on a foot, each made to the measure of somebody. */
const DUMMIES = [
  { x: 2180, wide: 74, high: 190, colors: LINEN },
  { x: 2440, wide: 52, high: 250, colors: ["#8a6aa8", "#7c5e9a"] },
  { x: 3480, wide: 92, high: 210, colors: ["#4f8a8c", "#467c80"] },
]
const dummy = (
  cut: Cutter,
  { x, wide, high, colors }: (typeof DUMMIES)[number],
) => {
  const foot = 942
  const hip = foot - 120
  const neck = hip - high
  cut(limb([x, hip, x, foot], [8, 8]), { colors: WALNUT, light: 0.5, lead: 4 })
  cut([x - 50, foot, x - 16, foot - 24, x + 16, foot - 24, x + 50, foot], {
    colors: WALNUT,
    light: 0.5,
  })
  cut(
    [
      x - 16,
      neck,
      x + 16,
      neck,
      x + wide * 0.8,
      neck + 36,
      x + wide * 0.62,
      neck + high * 0.55,
      x + wide,
      hip,
      x - wide,
      hip,
      x - wide * 0.62,
      neck + high * 0.55,
      x - wide * 0.8,
      neck + 36,
    ],
    { colors, light: 0.5, unlit: 0.64, cut: strips(0, wide * 0.5), lead: 5 },
  )
  cut(ellipse(x, neck - 14, 15, 15, 14), { colors: BRASS, light: 0.58 })
}

/** Where the five tried on what they left in: velvet, brass, and dummies to look on. */
export const fittingRoom: Character = {
  hues: {
    wall: PAPER,
    column: WALNUT,
    niche: ["#4a3068", "#543872"],
    deep: ["#3a2656", "#432c60"],
  },
  stone: ["#4a3a6c", "#544278", "#423462", "#5c4a80"],
  window: null,
  hasNave: false,
  hasRoses: false,
  hasLamps: false,
  shine: { x: 960, y: 170 },
  sun: { x: 960, y: -520 },
  back(cut) {
    cut(box(60, 60, WIDE - 120, 720), {
      colors: PAPER,
      light: 0.42,
      unlit: 0.62,
      cut: strips(0, 74),
      inner: 2.2,
    })
    cut(box(60, 760, WIDE - 120, 200), {
      colors: WALNUT,
      light: 0.38,
      unlit: 0.62,
      cut: bricks(148, 200, 0),
      inner: 2.4,
    })
    cut(box(60, 748, WIDE - 120, 16), {
      colors: BRASS,
      light: 0.42,
      cut: strips(0, 132),
      lead: 5,
    })
    // The rail that the curtains run on
    cut(box(90, 236, 1700, 16), {
      colors: BRASS,
      light: 0.52,
      cut: strips(0, 110),
      lead: 5,
    })
    for (const x of CURTAINS) curtain(cut, x)
    // Round lamps along the wall, as at the mirror of an actor
    for (const x of [420, 936, 1452, 2310, 2820, 3330]) {
      cut(ellipse(x, 160, 42, 42, 26), {
        colors: ["#ffd98a", "#ffc870", "#ffe6b0"],
        light: 0.8,
        unlit: 0.4,
        cut: fan(x, 160, 8, [16]),
        shines: true,
        lead: 5,
      })
    }
    for (const one of DUMMIES) dummy(cut, one)
  },
}
