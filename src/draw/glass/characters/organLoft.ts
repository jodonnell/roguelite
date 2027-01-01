import { bricks, fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, level, range, slab, upright } from "./tools"

// Plum and violet: velvet may be red anywhere but in a hall, where red is danger.
const CASE = ["#543c62", "#60466e", "#483456"]
const GILT = ["#d8a850", "#e4b862", "#c89844"]
const TIN = [
  ["#8ca4cc", "#9cb2d6", "#7c94be"],
  ["#a894c8", "#b6a4d2", "#9884ba"],
  ["#88b4bc", "#98c2c8", "#78a4ae"],
]

/** A pipe that stands on its foot at `y`. Its mouth is what speaks. */
const pipe = (
  cut: Cutter,
  { x, y, high, half }: Readonly<Record<"x" | "y" | "high" | "half", number>>,
  colors: readonly string[],
) => {
  const mouth = y - 1.5 - half
  cut(
    cells(
      x - half,
      y - high,
      x + half,
      y - high,
      x + half,
      y - 1.2,
      x + 0.1,
      y,
      x - 0.1,
      y,
      x - half,
      y - 1.2,
    ),
    {
      colors,
      light: 0.62,
      unlit: 0.5,
      shines: true,
      cut: level(118),
      lead: 5,
    },
  )
  cut(ellipse(at(x), at(y - high), at(half), 7, 12), {
    colors: ["#1c1428"],
    light: 0.3,
    lead: 4,
  })
  cut(
    cells(
      x,
      mouth - 0.75,
      x + half * 0.72,
      mouth + 0.1,
      x - half * 0.72,
      mouth + 0.1,
    ),
    { colors: GILT, light: 0.66, unlit: 0.6, lead: 4 },
  )
  slab(cut, [x - half * 0.72, mouth + 0.12, x + half * 0.72, mouth + 0.3], {
    colors: ["#150e20"],
    light: 0.24,
    lead: 3,
  })
}

/** A tower of pipes to each side, the longest where the hall ends. */
const rank = (cut: Cutter, side: 1 | -1) => {
  const to = (far: number) => (side < 0 ? far : 32 - far)
  const across = (from: number, end: number): readonly [number, number] => [
    Math.min(to(from), to(end)),
    Math.max(to(from), to(end)),
  ]
  range(0, 6).forEach((i) => {
    // One is gone: she got up and went to look for the bellows
    if (side > 0 && i === 3) return
    const half = 0.5 - i * 0.026
    pipe(
      cut,
      {
        x: to(1.8 + i * 1.04),
        y: 12.2,
        high: 10.2 - i * 0.62 - (i % 2) * 0.7,
        half,
      },
      TIN[(i + (side > 0 ? 1 : 0)) % TIN.length],
    )
  })
  const [left, right] = across(1, 8.8)
  // The case that they stand in, with a rail to hold them
  slab(cut, [left, 7.2, right, 7.5], {
    colors: GILT,
    light: 0.44,
    cut: upright(66),
  })
  slab(cut, [left, 12, right, 16], {
    colors: CASE,
    light: 0.4,
    cut: upright(104),
    lead: 6,
  })
  slab(cut, [left, 11.9, right, 12.3], {
    colors: GILT,
    light: 0.48,
    cut: upright(90),
  })
  for (const far of [2.9, 6.8]) {
    cut(ellipse(at(to(far)), at(14.1), 78, 78, 16), {
      colors: ["#6c5080", "#785a8c"],
      light: 0.44,
      cut: fan(at(to(far)), at(14.1), 8, [24, 52]),
    })
  }
}

/** Where the organ stood that the two of them come from. */
export const organLoft: Character = {
  hues: {
    wall: ["#33264e", "#3a2c56", "#2d2246", "#42325e"],
    column: ["#5e4a78", "#685482"],
    niche: ["#4c3c66", "#56446e"],
    deep: ["#211834", "#281e3c"],
  },
  hasNave: false,
  back(cut) {
    // Only beside the great window
    for (const [left, right] of [
      [1, 8.9],
      [23.1, 31],
    ]) {
      slab(cut, [left, 1, right, 16], {
        colors: ["#352850", "#3d2e58", "#2e2448"],
        light: 0.4,
        unlit: 0.72,
        cut: bricks(120, 160, 5),
        inner: 2,
      })
    }
    for (const x of [8.95, 23.05]) {
      beam(cut, [x, 1, x, 16], [15], {
        colors: CASE,
        light: 0.46,
        cut: level(150),
      })
    }
    // Folds of a curtain that was drawn for concerts
    for (const [x, way] of [
      [1, 1],
      [31, -1],
    ] as const) {
      cut(
        cells(
          x,
          1,
          x + way * 7.6,
          1,
          x + way * 4,
          2.6,
          x + way * 1.4,
          5.4,
          x,
          9,
        ),
        {
          colors: ["#56429a", "#4b3a8a", "#6250a8"],
          light: 0.44,
          cut: strips(way * 0.7, 54),
          lead: 6,
        },
      )
      beam(cut, [x, 5.6, x + way * 1.5, 5.4], 8, { colors: GILT, light: 0.5 })
    }
    rank(cut, -1)
    rank(cut, 1)
  },
}
