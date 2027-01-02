import { fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { block, body } from "./holding"
import { at, cells } from "./joinery"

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

/** The two reels that one climbs by: from where to where, and their top. */
const REELS = [
  [18, 27, 10, OCHRE],
  [37, 46, 10, MINT],
] as const
const FLOOR = 16

/** The thread of a reel, and its foot. One walks past them. */
const reel = (
  cut: Cutter,
  [left, right, top, colors]: (typeof REELS)[number],
) => {
  const middle = (left + right) / 2
  // Its stick goes up to where one stands, and the wall is seen on both sides of it.
  cut(box(at(middle) - 12, at(top) + 12, 24, 62), {
    colors: OAK,
    light: 0.4,
    lead: 4,
  })
  cut(box(at(middle - 2.8), at(top + 1.2), at(5.6), at(4.3)), {
    colors,
    light: 0.4,
    unlit: 0.56,
    cut: strips(Math.PI / 2 + 0.09, 25),
    inner: 2.2,
  })
  cut(
    cells([
      middle - 3.2,
      FLOOR - 0.5,
      middle + 3.2,
      FLOOR - 0.5,
      middle + 3.6,
      FLOOR,
      middle - 3.6,
      FLOOR,
    ]),
    { colors: OAK, light: 0.42, unlit: 0.66, cut: strips(0, 44) },
  )
}

const SUN = { x: 32, y: 5.9 }

/** A button of glass, that the evening comes in by. */
const button = (cut: Cutter) => {
  const [x, y] = [at(SUN.x), at(SUN.y)]
  cut(ellipse(x, y, 276, 276, 60), {
    colors: BLUE,
    light: 0.42,
    cut: fan(x, y, 30),
    lead: 8,
  })
  cut(ellipse(x, y, 238, 238, 60), {
    colors: ["#bfe0ee", "#a8d2e8", "#d4ecf2", "#96c6e2"],
    light: 0.84,
    unlit: 0.32,
    cut: fan(x, y, 16, [90, 168]),
    shines: true,
    lead: 6,
  })
  for (const way of [-1, 1]) {
    cut(limb([x - 55, y - 55 * way, x + 55, y + 55 * way], [9, 9]), {
      colors: OCHRE,
      light: 0.58,
      cut: strips(way > 0 ? 0.8 : 2.3, 24),
      lead: 4,
    })
    for (const side of [-55, 55]) {
      cut(ellipse(x + side, y + side * way, 27, 27, 24), {
        colors: PLUM,
        light: 0.42,
        cut: fan(x + side, y + side * way, 5),
        lead: 6,
      })
    }
  }
}

/** Shears, open, on a nail in the wall over the right bank. */
const shears = (cut: Cutter) => {
  const x = at(53)
  for (const [way, tip] of [
    [1, x - 110],
    [-1, x + 100],
  ]) {
    cut([x - way * 16, 212, x + way * 18, 206, tip + way * 14, 390, tip, 394], {
      colors: STEEL,
      light: 0.42,
      cut: strips(Math.PI / 2, 60),
      lead: 6,
    })
    cut(ellipse(x + way * 74, 130, 56, 50, 30), {
      colors: MINT,
      light: 0.54,
      cut: fan(x + way * 74, 130, 9),
      lead: 6,
    })
    cut(ellipse(x + way * 74, 130, 32, 28, 24), {
      colors: ["#3c3860"],
      light: 0.36,
      lead: 5,
    })
  }
  cut(ellipse(x, 206, 15, 15, 14), { colors: GOLD, light: 0.6, lead: 5 })
}

/** The pins in the cushion: each stands aslant, and has a bead for a head. */
const PINS = [
  [28.2, 27.4, 11.6, MINT],
  [30.4, 30, 10.4, OCHRE],
  [34, 34.6, 10.9, BLUE],
  [35.8, 36.7, 11.9, PLUM],
] as const

const pins = (cut: Cutter) => {
  for (const [foot, x, y, colors] of PINS) {
    cut(limb(cells([foot, 15, x, y]), [3, 3]), {
      colors: STEEL,
      light: 0.5,
      lead: 3,
    })
    cut(ellipse(at(x), at(y), 22, 22, 18), { colors, light: 0.5, lead: 5 })
  }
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
  windowsAt: [],
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  boards: LID,
  shine: { x: at(SUN.x), y: at(SUN.y) },
  sun: { x: at(SUN.x) - 260, y: -520 },
  back(cut) {
    // Checked cloth hangs behind it all, with a seam
    cut(box(60, 60, at(62), at(15)), {
      colors: LINEN,
      light: 0.42,
      unlit: 0.42,
      cut: (x, y) => {
        const fold = Math.sin(x / 150) * 14
        return Math.floor((y + fold) / 144) * 90 + Math.floor((x + fold) / 144)
      },
      inner: 2.2,
    })
    button(cut)
    shears(cut)
    for (const one of REELS) reel(cut, one)
    pins(cut)
    // A yardstick on threads
    for (const x of [11.6, 18.4]) {
      cut(limb(cells([x, 1, x, 4.2]), [3, 3]), {
        colors: GOLD,
        light: 0.62,
        cut: strips(Math.PI / 2, 36),
        lead: 2.5,
      })
    }
  },
  front(cut) {
    // The left bank is cloth, folded and piled up.
    const pile = [PLUM, OCHRE, BLUE, MINT, PLUM, OCHRE, BLUE]
    pile.forEach((colors, i) => {
      const high = 9.7 / pile.length
      const y = 7.27 + i * high
      const end = 18
      body(
        cut,
        cells([
          1,
          y,
          end - 0.4,
          y,
          end,
          y + high * 0.3,
          end,
          y + high * 0.7,
          end - 0.4,
          y + high,
          1,
          y + high,
        ]),
        {
          colors,
          light: 0.42,
          cut: (x, py) =>
            Math.floor((x + i * 83) / 210) * 3 +
            (py > at(y + high * 0.55) ? 1 : 0),
        },
      )
    })
    body(cut, cells([1, 6.27, 10, 6.27, 11.7, 7.2, 1, 7.2]), {
      colors: MINT,
      light: 0.42,
      cut: strips(Math.PI / 2, 66),
    })
    // The cushion, sewn in segments that meet under its top
    body(
      cut,
      cells([24.5, FLOOR - 0.02, 30, 13.27, 34, 13.27, 39.5, FLOOR - 0.02]),
      { colors: PLUM, light: 0.46, isSoft: true, cut: fan(at(32), at(12), 22) },
    )
    // The right bank is the top of the table, with a brass rule let into it.
    for (const [y, high, wide, colors] of [
      [7.27, 0.76, 132, LID],
      [8.03, 0.47, 30, GOLD],
      [8.5, 1.5, 180, LID],
    ] as const) {
      block(cut, [46, y, 17, high], {
        colors,
        light: 0.42,
        cut: strips(0, wide),
      })
    }
    // And its drawers, which nobody has shut all at once
    for (const [i, x] of [46.6, 52, 57.4].entries()) {
      for (const y of [10.5, 13.3]) {
        block(cut, [x, y, 4.8, 2.3], {
          colors: i % 2 ? OAK : LID,
          light: 0.36,
          cut: strips(0, 190),
        })
        cut(ellipse(at(x + 2.4), at(y + 1.15), 15, 15, 14), {
          colors: GOLD,
          light: 0.5,
          lead: 4,
        })
      }
    }
  },
}
