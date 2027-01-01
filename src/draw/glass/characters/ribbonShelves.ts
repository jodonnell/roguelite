import { CELL } from "@/src/sim/grid"
import { fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { block, body, ledge } from "./holding"

const LINEN = ["#8a86a0", "#7e7a98", "#9692aa", "#848094"]
const OAK = ["#9a7060", "#8a6256", "#a87e6a"]
/** Reels, sticks and the table are of paler wood on top. */
const LID = ["#c08a6a", "#b07c60", "#cc9876"]
const STEEL = ["#8aa8bc", "#7a98b0", "#9ab6c6"]
const PLUM = ["#6a4a80", "#5e4274", "#76548c"]
const MINT = ["#4f9a8c", "#438a80", "#5caa98"]
const OCHRE = ["#b88a48", "#a87c40", "#c89a58"]
const BLUE = ["#4a6ca8", "#3f6098", "#587cb8"]
const GOLD = ["#c89a4a", "#d8ac5c"]

type Reel = readonly [
  left: number,
  right: number,
  top: number,
  bottom: number,
  colors: readonly string[],
]

/** What one climbs by: reels of thread, the tall ones on others. */
const REELS: readonly Reel[] = [
  [720, 900, 660, 840, BLUE],
  [660, 900, 840, 1020, OCHRE],
  [1080, 1320, 840, 1020, MINT],
  [1140, 1320, 660, 840, PLUM],
  [1620, 1860, 840, 1020, BLUE],
]

/** The thread of a reel, and its foot. One walks past them. */
const reel = (cut: Cutter, [left, right, top, bottom, colors]: Reel) => {
  const middle = (left + right) / 2
  const half = (right - left) / 2
  // Its stick goes up to where one stands, and the wall is seen on both sides of it.
  cut(box(middle - 9, top + 12, 18, 52), { colors: OAK, light: 0.4, lead: 4 })
  const from = top + 62
  cut(box(middle - half * 0.68, from, half * 1.36, bottom - from - 24), {
    colors,
    light: 0.4,
    unlit: 0.56,
    cut: strips(Math.PI / 2 + 0.09, 21),
    inner: 2.2,
  })
  cut(
    [
      left + 14,
      bottom - 24,
      right - 14,
      bottom - 24,
      right,
      bottom,
      left,
      bottom,
    ],
    { colors: OAK, light: 0.42, unlit: 0.66, cut: strips(0, 44) },
  )
}

/** What is seen of its rim: one jumps up through that, so there is next to nothing. */
const rim = (cut: Cutter, [left, right, top]: Reel) =>
  ledge(cut, [left / CELL, right / CELL, top / CELL], { colors: LID })

/** Boards that hang on threads: a yardstick, and a hem that is still on the line. */
const HUNG = [
  [660, 1140, 240],
  [1200, 1560, 300],
] as const

/** A sewing table, as large as a hall, and all that was left on it. */
export const ribbonShelves: Character = {
  hues: {
    wall: LINEN,
    column: OAK,
    niche: ["#4e4a72", "#565280"],
    deep: ["#3c3860", "#444068"],
  },
  stone: ["#6c5a7c", "#625072", "#786688", "#66547a"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  boards: OCHRE,
  shine: { x: 960, y: 520 },
  sun: { x: 700, y: -520 },
  back(cut) {
    // Checked cloth hangs behind it all, with a seam
    cut(box(60, 60, 1800, 960), {
      colors: LINEN,
      light: 0.42,
      unlit: 0.42,
      cut: (x, y) => {
        const fold = Math.sin(x / 150) * 14
        return Math.floor((y + fold) / 96) * 40 + Math.floor((x + fold) / 96)
      },
      inner: 2.2,
    })
    // A button of glass, that the day comes in by
    cut(ellipse(960, 520, 262, 262, 60), {
      colors: BLUE,
      light: 0.42,
      cut: fan(960, 520, 30),
      lead: 8,
    })
    cut(ellipse(960, 520, 226, 226, 60), {
      colors: ["#bfe0ee", "#a8d2e8", "#d4ecf2", "#96c6e2"],
      light: 0.84,
      unlit: 0.32,
      cut: fan(960, 520, 16, [90, 168]),
      shines: true,
      lead: 6,
    })
    for (const [x, y] of [
      [905, 465],
      [1015, 465],
      [905, 575],
      [1015, 575],
    ]) {
      cut(ellipse(x, y, 27, 27, 24), {
        colors: PLUM,
        light: 0.42,
        cut: fan(x, y, 5),
        lead: 6,
      })
    }
    for (const [a, b, c, d] of [
      [905, 465, 1015, 575],
      [1015, 465, 905, 575],
    ]) {
      cut(limb([a, b, c, d], [9, 9]), {
        colors: OCHRE,
        light: 0.58,
        cut: strips(b > 500 ? 2.3 : 0.8, 24),
        lead: 4,
      })
    }
    // Shears, open, on a nail in the wall over the right bank
    for (const [way, tip] of [
      [1, 1480],
      [-1, 1690],
    ]) {
      cut(
        [
          1590 - way * 16,
          268,
          1590 + way * 18,
          262,
          tip + way * 14,
          470,
          tip,
          474,
        ],
        {
          colors: STEEL,
          light: 0.42,
          cut: strips(Math.PI / 2, 60),
          lead: 6,
        },
      )
      cut(limb([1590, 262, 1590 + way * 50, 190], [15, 12]), {
        colors: MINT,
        light: 0.54,
        lead: 5,
      })
      cut(ellipse(1590 + way * 76, 138, 58, 54, 30), {
        colors: MINT,
        light: 0.54,
        cut: fan(1590 + way * 76, 138, 9),
        lead: 6,
      })
      cut(ellipse(1590 + way * 76, 138, 33, 30, 24), {
        colors: ["#3c3860"],
        light: 0.36,
        lead: 5,
      })
    }
    cut(ellipse(1590, 262, 15, 15, 14), { colors: GOLD, light: 0.6, lead: 5 })
    // The dark drawer that stands open under the right bank
    cut(box(1320, 660, 540, 360), {
      colors: PLUM,
      light: 0.36,
      unlit: 0.6,
      cut: strips(Math.PI / 2, 84),
    })
    for (const [x, y, wide, colors] of [
      [1530, 700, 46, OCHRE],
      [1650, 716, 34, MINT],
      [1750, 694, 40, BLUE],
    ] as const) {
      cut(limb([x, 660, x, y + 20], [3, 3]), {
        colors: GOLD,
        light: 0.5,
        lead: 2,
      })
      cut(ellipse(x, y + 42, wide, wide, 24), {
        colors,
        light: 0.5,
        cut: fan(x, y + 42, 7, [wide * 0.55]),
        lead: 5,
      })
    }
    for (const one of REELS) reel(cut, one)
    for (const [left, right, y] of HUNG) {
      for (const x of [left + 40, right - 40]) {
        cut(limb([x, 60, x, y + 14], [3, 3]), {
          colors: GOLD,
          light: 0.62,
          cut: strips(Math.PI / 2, 36),
          lead: 2.5,
        })
      }
    }
    // Two pins hold up a ruler over the hatch
    for (const x of [1400, 1600]) {
      cut(limb([x, 660, x, 966], [3, 3]), {
        colors: STEEL,
        light: 0.5,
        lead: 3,
      })
    }
  },
  holds(cut) {
    for (const one of REELS) rim(cut, one)
  },
  front(cut) {
    // The left bank is cloth, folded and piled up.
    const pile = [
      [60, 360, 376, 58, PLUM],
      [60, 360, 434, 62, OCHRE],
      [60, 660, 496, 56, BLUE],
      [60, 660, 552, 72, MINT],
      [60, 660, 624, 58, PLUM],
      [60, 660, 682, 76, OCHRE],
      [60, 660, 758, 62, BLUE],
      [60, 660, 820, 82, PLUM],
      [60, 660, 902, 64, MINT],
      [60, 660, 966, 54, OCHRE],
    ] as const
    pile.forEach(([left, right, y, high, colors], i) => {
      const round = Math.min(26, high / 2)
      const end = y === 496 ? 600 : right
      body(
        cut,
        [
          left,
          y,
          end - round,
          y,
          right - 8,
          y + high * 0.25,
          right,
          y + high / 2,
          right - 8,
          y + high * 0.75,
          right - round,
          y + high,
          left,
          y + high,
        ],
        {
          colors,
          light: 0.42,
          cut: (x, py) =>
            Math.floor((x + i * 53) / 104) * 3 + (py > y + high * 0.55 ? 1 : 0),
        },
      )
    })
    body(cut, [366, 380, 366, 496, 600, 496], {
      colors: OCHRE,
      light: 0.42,
      cut: strips(Math.PI / 2, 66),
    })
    // The right bank is the top of the table, with a brass rule let into it.
    for (const [y, high, wide, colors] of [
      [8.27, 0.76, 132, LID],
      [9.03, 0.47, 30, GOLD],
      [9.5, 1.5, 180, LID],
    ] as const) {
      block(cut, [22, y, 9, high], {
        colors,
        light: 0.42,
        cut: strips(0, wide),
      })
    }
  },
}
