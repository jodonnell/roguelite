import { fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

const PAPER = ["#dcc68c", "#e6d29a", "#d0b87c"]
const BRASS = ["#a88c50", "#b4985a"]
const INK = { colors: ["#2e3428"], light: 0.28, lead: 1.6 }
const GOLD = ["#d8b050", "#e4bc5c"]

/** A leaf with a moon on it, as thin as the day is old, and that day crossed out. */
const leaf = (
  cut: Cutter,
  [x, y]: readonly [number, number],
  day: number,
  lean: number,
) => {
  const turned = (u: number, v: number) => [
    x + u * Math.cos(lean) - v * Math.sin(lean),
    y + u * Math.sin(lean) + v * Math.cos(lean),
  ]
  const [w, h] = [1.9, 2.3]
  cut(
    cells(
      ...turned(-w, -h),
      ...turned(w, -h),
      ...turned(w, h - 0.5),
      ...turned(w - 0.8, h),
      ...turned(-w, h),
    ),
    {
      colors: PAPER,
      light: 0.46,
      unlit: 0.5,
      cut: (px, py) => (py < at(y - h + 1) + (px - at(x)) * lean ? 0 : 1),
      lead: 5.5,
    },
  )
  const [mx, my] = turned(0, 0.2).map(at)
  cut(ellipse(mx, my, 50, 50, 24), {
    colors: ["#4a5a48", "#546450"],
    light: 0.4,
    cut: fan(mx, my, 7),
    lead: 4,
  })
  const thin = 12 + (day % 5) * 9
  cut(ellipse(mx + 50 - thin, my, thin, 46, 18), {
    colors: GOLD,
    light: 0.72,
    lead: 3,
  })
  for (const i of range(0, 2 + (day % 3))) {
    const [a, b] = [turned(-1.4 + i * 0.5, -1.9), turned(-1.4 + i * 0.5, -1.4)]
    beam(cut, [...a, ...b], 3, INK)
  }
  if (day % 2 === 0)
    beam(cut, [...turned(-1.4, 1.8), ...turned(1.4, -1)], 4, INK)
}

const LEAVES = [
  [4.4, 3.6],
  [27.6, 3.6],
  [9.4, 9.9],
  [22.6, 9.9],
  [16, 9.9],
  [5, 14],
  [27, 14],
  [13.2, 15.6],
  [19, 15.6],
  [4.4, 20],
  [27.6, 20],
  [10.2, 22.6],
  [22, 22.8],
  [16, 22.4],
  [6, 27.4],
  [26, 27.6],
] as const

export const tornDays: Character = {
  hues: {
    wall: ["#364a34", "#3e543a", "#2e402c"],
    column: ["#847c54", "#90885e"],
    niche: ["#50644a", "#5a6e52"],
    deep: ["#202c1e", "#263224"],
  },
  stone: ["#384432", "#404e3a", "#303c2c", "#485642"],
  window: null,
  windowsAt: [
    { x: 16, y: 5.8 },
    { x: 16, y: 27.2 },
  ],
  shine: { x: at(16), y: at(5) },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  boards: ["#b8a068", "#c4ac74", "#ac945e"],
  back(cut) {
    // All of it hangs on one very large card.
    slab(cut, [1, 0, 31, 35], {
      colors: ["#3c5238", "#445c40", "#344830", "#4c6448"],
      light: glow(16, 12, 18, 0.24, 0.46),
      unlit: 0.62,
      cut: strips(0.4, 170),
      inner: 2.4,
    })
    slab(cut, [2, 1.2, 30, 34], {
      colors: ["#465e42", "#4e684a"],
      light: glow(16, 12, 18, 0.26, 0.48),
      unlit: 0.62,
      cut: shards(210, 6),
      inner: 2.2,
    })
    // The rings that they were torn from
    beam(cut, [2.4, 1.6, 29.6, 1.6], 7, {
      colors: BRASS,
      cut: strips(0, 120),
    })
    for (const x of range(3, 29, 1.3)) {
      cut(ellipse(at(x), at(1.6), 13, 30, 16), {
        colors: BRASS,
        light: 0.5,
        lead: 3.5,
      })
    }
    for (const [i, place] of LEAVES.entries())
      leaf(cut, place, i * 3 + 1, (((i * 7) % 5) - 2) * 0.05)
    // Yesterday, and all the days before that, in a heap
    for (const [x, y, lean] of [
      [4, 33.4, 0.3],
      [7, 33.7, -0.2],
      [10.5, 33.5, 0.15],
      [19.6, 33.6, -0.3],
      [28.6, 33.4, 0.25],
    ]) {
      cut(
        cells(
          x - 1.6,
          y + 0.4,
          x - 1.3,
          y - 0.7 - lean,
          x + 1.5,
          y - 0.6 + lean,
          x + 1.7,
          y + 0.4,
        ),
        { colors: PAPER, light: 0.4, cut: strips(0.3, 50) },
      )
    }
  },
}
