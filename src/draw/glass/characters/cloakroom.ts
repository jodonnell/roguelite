import { bricks, fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const WOOD = ["#7a5450", "#6c4a4a", "#865c54"]
const BRASS = ["#e8b04a", "#d89c3a"]
const RAIL = { from: 774, to: 1116, y: 336 }

/** The coats of the five, each on a peg of its own, and all as short as they are. */
const COATS = [
  { colors: ["#2f9a94", "#2a8a88"], trim: "#e8b04a", long: 190 },
  { colors: ["#a04ac0", "#9040b0"], trim: "#e07ab8", long: 214 },
  { colors: ["#b86a34", "#a85c2c"], trim: "#4f9a48", long: 236 },
  { colors: ["#3a72b8", "#3264a8"], trim: "#d8e4f0", long: 200 },
  { colors: ["#9a84cc", "#8a74be"], trim: "#e8b04a", long: 250 },
]

const coat = (
  cut: Cutter,
  x: number,
  { colors, trim, long }: (typeof COATS)[number],
) => {
  const y = RAIL.y + 26
  cut(limb([x, RAIL.y - 4, x, y - 6, x + 9, y - 2], [4, 4, 5]), {
    colors: BRASS,
    light: 0.6,
    lead: 3,
  })
  cut(
    [
      x - 9,
      y,
      x + 9,
      y,
      x + 27,
      y + 34,
      x + 31,
      y + long,
      x - 31,
      y + long,
      x - 27,
      y + 34,
    ],
    { colors, light: 0.56, cut: strips(0.06, 21), lead: 5, inner: 2.4 },
  )
  cut([x - 9, y, x + 9, y, x + 15, y + 26, x, y + 40, x - 15, y + 26], {
    colors: [trim],
    light: 0.6,
    lead: 4,
  })
  cut(box(x - 31, y + long - 14, 62, 14), {
    colors: [trim],
    light: 0.52,
    cut: strips(0, 20),
    lead: 4,
  })
}

/** Where the family hung its coats: green paper, and a rail with five pegs. */
export const cloakroom: Character = {
  hues: {
    wall: ["#23605c", "#2a6a62", "#1f5658", "#2f7268"],
    column: ["#5a5a8c", "#50548a", "#646094"],
    niche: ["#2f7a70", "#378478"],
    deep: ["#1f4a50", "#235254"],
  },
  stone: ["#3a3468", "#443c74", "#342f60", "#4a427c"],
  window: null,
  hasNave: false,
  hasRoses: false,
  shine: { x: 945, y: 470 },
  sun: { x: 945, y: -520 },
  back(cut) {
    // Paper in stripes over a dado of wood
    cut(box(60, 60, 1800, 700), {
      colors: ["#1f5a5a", "#24625e", "#2a6c64", "#24625e"],
      light: 0.44,
      unlit: 0.62,
      cut: strips(0, 62),
      inner: 2.2,
    })
    cut(box(60, 742, 1800, 158), {
      colors: WOOD,
      light: 0.4,
      unlit: 0.62,
      cut: bricks(96, 158, 4),
      inner: 2.4,
    })
    cut(box(60, 730, 1800, 18), {
      colors: BRASS,
      light: 0.42,
      cut: strips(0, 120),
      lead: 5,
    })
    // A lamp over the coats, that has been left on
    cut(ellipse(945, 190, 74, 74, 30), {
      colors: WOOD,
      light: 0.56,
      cut: fan(945, 190, 12),
      lead: 6,
    })
    cut(ellipse(945, 190, 56, 56, 28), {
      colors: ["#ffd98a", "#ffc870", "#ffe6b0"],
      light: 0.8,
      unlit: 0.4,
      cut: fan(945, 190, 8, [20]),
      shines: true,
      lead: 5,
    })
    const wide = RAIL.to - RAIL.from
    cut(box(RAIL.from, RAIL.y - 16, wide, 30), {
      colors: WOOD,
      light: 0.6,
      cut: strips(0, wide / 5),
      lead: 6,
    })
    COATS.forEach((one, i) =>
      coat(cut, RAIL.from + (wide / 5) * (i + 0.5), one),
    )
    // Umbrellas in a stand, by the way out
    for (const [i, color] of ["#5a86c8", "#c08a3c", "#7a5ab8"].entries()) {
      const x = 1580 + i * 26
      cut(limb([x, 260, x - 8 + i * 8, 330, x - 4, 452], [4, 15, 5]), {
        colors: [color],
        light: 0.54,
        cut: strips(1.4, 44),
        lead: 4,
      })
    }
    cut(box(1552, 392, 110, 86), {
      colors: BRASS,
      light: 0.5,
      cut: strips(0, 28),
      lead: 5,
    })
  },
}
