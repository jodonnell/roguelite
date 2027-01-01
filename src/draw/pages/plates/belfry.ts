import { bricks, fan, shards, strips } from "@/src/draw/glass/cuts"
import { arch, box, lancet, limb, ellipse } from "@/src/draw/glass/shapes"
import type { Plate } from "./plate"
import { cutFrame, cutWall, PANEL_GLASS, within } from "./wall"

/** The middle of the great bell, and its rim, on which one can stand. */
export const BELL = { x: 960, rim: 838 }
/** The window in the middle of it, where whoever it tells of is seen. */
const HEART = { width: 396, height: 778 }
/** What is told is written below it. */
export const BELFRY_WORDS = { x: 960, top: 880, bottom: 1060 }

export const CELL = { width: 113, height: 128 }
const PANE = { width: 101, height: 118 }
/** So many panes are in each column, from the middle of the bell outwards. */
const COLUMNS = [6, 6, 6, 5, 4, 1]
const COLUMN_FROM = HEART.width / 2 + 16

type Cell = Readonly<{ side: -1 | 1; column: number; row: number }>

/** All panes of the bell: the lowest row first, and from the middle outwards. */
export const cells: readonly Cell[] = Array.from(
  { length: Math.max(...COLUMNS) },
  (_, row) => row,
).flatMap((row) =>
  COLUMNS.flatMap((high, column): Cell[] =>
    row < high
      ? [
          { side: -1, column, row },
          { side: 1, column, row },
        ]
      : [],
  ),
)
export const BELL_PANES = cells.length

/** The middle of a pane's sill. */
export const placeInBell = (pane: number) => {
  const { side, column, row } = cells[pane]
  return {
    x: BELL.x + side * (COLUMN_FROM + (column + 0.5) * CELL.width),
    y: BELL.rim - 12 - row * CELL.height,
  }
}

const HUES = [
  ["#3f8ac0", "#4a9ac8", "#357ab4"],
  ["#8a58b4", "#9a68c0", "#7a4aa6"],
  ["#2fa08e", "#3fb09a", "#28907e"],
  ["#c0587e", "#cc6a8a", "#b04a74"],
  ["#c08a3a", "#cc9a4a", "#b07c30"],
  ["#5a9a4a", "#6aaa56", "#4c8a40"],
]
const BRONZE = ["#7a5a34", "#8a673a", "#6c4f36", "#946e3c"]
const GOLD = ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"]

/** One side of the bell from its crown to its rim. The other is the same. */
const SIDE = [
  [0, 8],
  [260, 10],
  [450, 28],
  [580, 74],
  [690, 154],
  [764, 280],
  [806, 430],
  [838, 560],
  [878, 690],
  [918, 838],
] as const

const outline = [
  ...SIDE.toReversed().flatMap(([x, y]) => [BELL.x - x, y]),
  ...SIDE.slice(1).flatMap(([x, y]) => [BELL.x + x, y]),
]

const starAt = (x: number, y: number, size: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const far = i % 2 ? size * 0.42 : size * 1.4
    const turn = (i / 8) * Math.PI * 2
    return [x + Math.sin(turn) * far, y - Math.cos(turn) * far]
  }).flat()

/** The belfry from inside: a bell of glass that fills it, and the night behind. */
export const belfryPlate: Plate = {
  sun: { x: 960, y: -500 },
  draw(on) {
    cutWall(on)
    on("night")(box(44, 0, 1832, 846), {
      colors: ["#22307e", "#2a2c78", "#1f3f86", "#33307e"],
      light: 0.56,
      unlit: 0.24,
      cut: fan(BELL.x, 500, 17, [1, 560, 760]),
      lead: 7,
    })
    for (const [x, y, size] of [
      [150, 120, 17],
      [286, 232, 12],
      [112, 330, 11],
      [360, 84, 12],
      [176, 470, 13],
      [1790, 132, 15],
      [1640, 226, 12],
      [1812, 372, 13],
      [1566, 76, 11],
      [1730, 486, 12],
    ]) {
      on("stars")(starAt(x, y, size), {
        colors: ["#fff3c4"],
        light: 1.2,
        unlit: 0.3,
        lead: 3,
      })
    }
    // The posts that it hangs between, and a brace to each of them
    for (const side of [-1, 1]) {
      const at = (x: number) => BELL.x + side * x
      const wood = {
        colors: ["#5a4064", "#664870", "#503a5e"],
        light: 0.6,
        unlit: 0.4,
        lead: 7,
      }
      on("wood")(limb([at(560), -30, at(740), 110, at(930), 330], [20]), {
        ...wood,
        cut: strips(side * 0.8, 120),
      })
      on("wood")(box(at(920) - 42, -10, 84, 870), {
        ...wood,
        cut: bricks(200, 170, side + 4),
      })
    }

    const inside = within(on, outline)
    cutFrame(
      on,
      "bronze",
      outline.map((value, i) =>
        i % 2 ? value - 10 : value + Math.sign(value - BELL.x) * 20,
      ),
      60,
    )
    inside("bronze")(outline, {
      colors: BRONZE,
      light: 0.72,
      unlit: 0.3,
      cut: (x, y) => {
        const wide = 0.5 + y / 1100
        return (
          Math.floor(y / 128) * 31 + Math.floor((x - BELL.x) / (150 * wide)) + 9
        )
      },
      isSoft: true,
      lead: 7,
    })
    cells.forEach(({ side, column, row }, pane) => {
      const { x, y } = placeInBell(pane)
      const shape = arch(x, y, PANE.width, PANE.height)
      const hue = (column * 2 + row * 3 + (side > 0 ? 3 : 0)) % HUES.length
      inside(`pane ${pane}`)(shape, {
        colors: HUES[hue],
        light: 0.84,
        unlit: 0.2,
        cut: fan(x, y - 66, 8, [32]),
        inner: 2,
        lead: 6,
        shines: true,
      })
    })

    const { width, height } = HEART
    const heart = lancet(BELL.x, BELL.rim, width, height)
    cutFrame(
      on,
      "rim",
      lancet(BELL.x, BELL.rim + 12, width + 34, height + 34),
      62,
    )
    const core = within(on, heart)("heart")
    const air = { unlit: 0.17, lead: 5, inner: 2.8, shines: true }
    const middle = { x: BELL.x, y: 520 }
    core(heart, {
      ...air,
      colors: ["#4a4a9e", "#5a4a9a", "#3f5298"],
      light: 0.66,
      cut: fan(middle.x, middle.y, 9, [1, 270, 390]),
    })
    core(ellipse(middle.x, middle.y, 190, 240, 48), {
      ...air,
      colors: ["#c46a6a", "#d47c62", "#b45a78"],
      light: 0.78,
      cut: fan(middle.x, middle.y, 16),
    })
    core(ellipse(middle.x, middle.y, 138, 180, 40), {
      ...air,
      colors: ["#ffcf7a", "#ffdc94", "#ffc466"],
      light: 1,
      cut: fan(middle.x, middle.y, 12, [60]),
    })
    // The rim: gold, as it is what one stands on
    on("rim")(
      [
        BELL.x - 930,
        BELL.rim + 32,
        BELL.x - 908,
        BELL.rim,
        BELL.x + 908,
        BELL.rim,
        BELL.x + 930,
        BELL.rim + 32,
      ],
      {
        colors: GOLD,
        light: 1,
        unlit: 0.42,
        cut: strips(0, 83),
        lead: 6,
      },
    )
    on("panel")(
      box(0, BELFRY_WORDS.top - 10, 1920, 1080 - BELFRY_WORDS.top + 10),
      { ...PANEL_GLASS, cut: shards(190, 5) },
    )
  },
}
