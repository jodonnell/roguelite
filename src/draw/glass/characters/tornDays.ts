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
      light: 0.34,
      unlit: 0.56,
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
    light: 0.54,
    lead: 3,
  })
  for (const i of range(0, 2 + (day % 3))) {
    const [a, b] = [turned(-1.4 + i * 0.5, -1.9), turned(-1.4 + i * 0.5, -1.4)]
    beam(cut, [...a, ...b], 3, INK)
  }
  if (day % 2 === 0)
    beam(cut, [...turned(-1.4, 1.8), ...turned(1.4, -1)], 4, INK)
}

/** Today: it is larger than all other days, and hasn't been torn off yet. */
const TODAY = { x: 16, y: 14.6, r: 4.3 }
const MOONLIT = ["#9cc4f4", "#b8d8fa", "#86b0ea"]
const SUNLIT = ["#ffc45a", "#ffd680", "#f8b048"]

/** Its leaf, with a light behind it that is half day and half night. */
const today = (cut: Cutter) => {
  const { x, y, r } = TODAY
  cut(
    cells(
      x - 6,
      y - 7,
      x + 6.1,
      y - 6.8,
      x + 5.8,
      y + 4.6,
      x + 3.6,
      y + 6.6,
      x - 6.2,
      y + 6.3,
    ),
    {
      colors: PAPER,
      light: glow(x, y, 8, 0.34, 0.5),
      unlit: 0.5,
      cut: shards(150, 9),
      inner: 1.8,
      lead: 7,
    },
  )
  // Its corner has come loose already.
  cut(cells(x + 5.8, y + 4.6, x + 3.6, y + 6.6, x + 3.9, y + 4.9), {
    colors: BRASS,
    light: 0.5,
    lead: 5,
  })
  const [u, v] = [at(x), at(y)]
  cut(ellipse(u, v, at(r + 0.5), at(r + 0.5), 48), {
    colors: BRASS,
    light: 0.5,
    cut: fan(u, v, 24),
    lead: 6,
  })
  cut(ellipse(u, v, at(r), at(r), 48), {
    colors: SUNLIT,
    light: 0.86,
    unlit: 0.38,
    shines: true,
    cut: fan(u, v, 16, [at(1.6), at(3)]),
    lead: 5,
    inner: 2.8,
  })
  const turns = range(0, 20).map((i) => Math.PI / 2 + (i / 20) * Math.PI)
  cut(
    cells(
      ...turns.flatMap((way) => [x + Math.cos(way) * r, y + Math.sin(way) * r]),
      ...turns
        .toReversed()
        .flatMap((way) => [
          x - Math.cos(way) * r * 0.32,
          y + Math.sin(way) * r,
        ]),
    ),
    {
      colors: MOONLIT,
      light: 0.78,
      unlit: 0.38,
      shines: true,
      cut: fan(at(x - 2.4), v, 11, [at(1.5)]),
      lead: 6,
      inner: 2.8,
    },
  )
}

const LEAVES = [
  [4.4, 3.6],
  [27.6, 3.6],
  [5, 11.6],
  [27, 12.4],
  [4.6, 20],
  [27.4, 20.6],
  [7, 27.4],
  [25.4, 27.6],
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
  windowsAt: [{ x: 16, y: 27.2 }],
  shine: { x: at(TODAY.x), y: at(TODAY.y) },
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
    today(cut)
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
