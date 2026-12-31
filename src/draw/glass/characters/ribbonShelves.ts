import { fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const LINEN = ["#8a86a0", "#7e7a98", "#9692aa", "#848094"]
const OAK = ["#9a7060", "#8a6256", "#a87e6a"]
const STEEL = ["#8aa8bc", "#7a98b0", "#9ab6c6"]
const PLUM = ["#6a4a80", "#5e4274", "#76548c"]
const MINT = ["#4f9a8c", "#438a80", "#5caa98"]
const OCHRE = ["#b88a48", "#a87c40", "#c89a58"]
const BLUE = ["#4a6ca8", "#3f6098", "#587cb8"]
const GOLD = ["#c89a4a", "#d8ac5c"]

/** A reel of thread that stands on its end, with a lid that can be stood on. */
const reel = (
  cut: Cutter,
  left: number,
  right: number,
  top: number,
  bottom: number,
  colors: readonly string[],
) => {
  const middle = (left + right) / 2
  const half = (right - left) / 2
  const wood = { colors: OAK, light: 0.6, unlit: 0.7, cut: strips(0, 44) }
  cut(
    [
      left,
      top + 16,
      right,
      top + 16,
      right - 14,
      top + 36,
      left + 14,
      top + 36,
    ],
    wood,
  )
  cut(box(middle - half * 0.68, top + 36, half * 1.36, bottom - top - 60), {
    colors,
    light: 0.58,
    unlit: 0.66,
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
    wood,
  )
}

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
  shine: { x: 960, y: 520 },
  sun: { x: 700, y: -520 },
  back(cut) {
    // Checked cloth hangs behind it all, with a seam
    cut(box(60, 60, 1800, 960), {
      colors: LINEN,
      light: 0.42,
      unlit: 0.6,
      cut: (x, y) => {
        const fold = Math.sin(x / 150) * 14
        return Math.floor((y + fold) / 96) * 40 + Math.floor((x + fold) / 96)
      },
      inner: 2.2,
    })
    // A button of glass, that the day comes in by
    cut(ellipse(960, 520, 262, 262, 60), {
      colors: BLUE,
      light: 0.56,
      cut: fan(960, 520, 30),
      lead: 8,
    })
    cut(ellipse(960, 520, 226, 226, 60), {
      colors: ["#bfe0ee", "#a8d2e8", "#d4ecf2", "#96c6e2"],
      light: 0.84,
      unlit: 0.45,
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
          light: 0.56,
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
    cut(box(1440, 660, 420, 360), {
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
      cut(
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
          light: 0.56,
          unlit: 0.66,
          cut: (x, py) =>
            Math.floor((x + i * 53) / 104) * 3 + (py > y + high * 0.55 ? 1 : 0),
          inner: 2.4,
          lead: 6,
        },
      )
    })
    cut([366, 380, 366, 496, 600, 496], {
      colors: OCHRE,
      light: 0.56,
      unlit: 0.66,
      cut: strips(Math.PI / 2, 66),
    })
    // The right bank is the top of the table, with a brass rule let into it.
    cut(box(1320, 496, 540, 46), {
      colors: OAK,
      light: 0.6,
      unlit: 0.7,
      cut: strips(0, 132),
    })
    cut(box(1320, 542, 540, 28), {
      colors: GOLD,
      light: 0.6,
      unlit: 0.7,
      cut: strips(0, 30),
      inner: 1.8,
    })
    cut(box(1320, 570, 540, 90), {
      colors: OAK,
      light: 0.54,
      unlit: 0.66,
      cut: strips(0, 180),
    })
    cut(box(1320, 660, 120, 180), {
      colors: OAK,
      light: 0.54,
      unlit: 0.66,
      cut: strips(Math.PI / 2, 60),
    })
    // The pincushion lies along the floor of the pit.
    cut(
      [
        660, 1020, 666, 1000, 700, 1008, 780, 1012, 1140, 1012, 1230, 1008,
        1254, 1000, 1262, 1020,
      ],
      { colors: PLUM, light: 0.6, cut: strips(0, 60) },
    )
    // What one climbs by: reels of thread, the tall ones on others
    reel(cut, 720, 960, 660, 840, BLUE)
    reel(cut, 690, 930, 840, 1020, OCHRE)
    reel(cut, 1020, 1260, 840, 1020, MINT)
    reel(cut, 1140, 1320, 660, 840, PLUM)
    reel(cut, 1620, 1860, 840, 1020, BLUE)
    // A yardstick on two threads, and a hem that is still on the line
    for (const [left, right, y] of [
      [660, 1140, 240],
      [1200, 1560, 300],
    ]) {
      cut(box(left, y + 16, right - left, 20), {
        colors: OCHRE,
        light: 0.62,
        unlit: 0.7,
        cut: strips(0, 30),
        inner: 1.8,
      })
      for (const x of [left + 40, right - 40]) {
        cut(limb([x, 60, x, y + 14], [3, 3]), {
          colors: GOLD,
          light: 0.62,
          cut: strips(Math.PI / 2, 36),
          lead: 2.5,
        })
        cut(ellipse(x, y + 26, 11, 11, 14), {
          colors: STEEL,
          light: 0.66,
          lead: 4,
        })
      }
    }
    cut(limb([1100, 1012, 1118, 980], [2, 2]), {
      colors: STEEL,
      light: 0.6,
      cut: shards(30, 1),
      lead: 2,
    })
  },
}
