import { fan, shards, strips } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab, upright } from "./tools"

const MOON = { x: 47.5, y: 6.2 }
const OAK = ["#5a4658", "#645064", "#503e50"]
const LINEN = ["#8088b0", "#8a92ba", "#767ea6"]
const byMoon = glow(MOON.x, MOON.y, 22, 0.24, 0.56)

/** The moon itself is asleep, and nobody dares to breathe. */
const moon = (cut: Cutter) => {
  const { x, y } = MOON
  cut(arch(at(x), at(12), at(15), at(10.8)), {
    colors: OAK,
    light: 0.46,
    cut: fan(at(x), at(9), 22),
    lead: 7,
  })
  cut(arch(at(x), at(11.7), at(13.8), at(10)), {
    colors: ["#33508a", "#3a5a96", "#2d467c", "#4668a4"],
    light: glow(x, y, 6, 0.5, 0.82),
    unlit: 0.42,
    shines: true,
    cut: shards(120, 3),
    lead: 6,
  })
  cut(ellipse(at(x), at(y + 0.4), at(3.7), at(3.7), 40), {
    colors: ["#f0e0b0", "#f6eac6", "#e6d29c"],
    light: 0.95,
    unlit: 0.4,
    shines: true,
    cut: fan(at(x - 6), at(y - 4), 16),
    lead: 6,
  })
  const ink = { colors: ["#4a4478"], light: 0.44, lead: 2 }
  for (const side of [-1, 1]) {
    beam(
      cut,
      [
        x + side * 0.7,
        y,
        x + side * 1.4,
        y + 0.45,
        x + side * 2.2,
        y + 0.35,
        x + side * 2.8,
        y - 0.2,
      ],
      [2, 6, 6, 2],
      ink,
    )
  }
  cut(ellipse(at(x), at(y + 2.3), at(0.5), at(0.36)), ink)
  // Its nightcap, which hangs over the frame
  cut(
    cells(
      x - 3.5,
      y - 1.1,
      x - 2.4,
      y - 3,
      x,
      y - 4.4,
      x + 3.4,
      y - 4,
      x + 5.4,
      y - 1.4,
      x + 5.2,
      y + 0.6,
      x + 4,
      y - 1.2,
      x + 3.5,
      y - 0.8,
      x,
      y - 1.9,
    ),
    {
      colors: ["#7a5a9a", "#8664a6"],
      light: 0.7,
      unlit: 0.44,
      shines: true,
      isSoft: true,
      cut: strips(1.1, 60),
      lead: 5.6,
    },
  )
  cut(ellipse(at(x + 5.2), at(y + 1.1), at(0.6)), {
    colors: ["#f0e0b0"],
    light: 0.9,
    unlit: 0.4,
    shines: true,
    lead: 5,
  })
}

/** The head of a bed for a giant, with a pillow that has kept its dent. */
const bed = (cut: Cutter, x: number, foot: number, wide: number) => {
  const half = wide / 2
  cut(
    cells(
      x - half,
      foot,
      x - half,
      foot - 4.6,
      x - half * 0.6,
      foot - 5.4,
      x,
      foot - 6.4,
      x + half * 0.6,
      foot - 5.4,
      x + half,
      foot - 4.6,
      x + half,
      foot,
    ),
    { colors: OAK, light: 0.44, unlit: 0.66, cut: upright(74), lead: 6 },
  )
  cut(ellipse(at(x), at(foot - 3.7), at(0.8)), {
    colors: ["#c0a060"],
    light: 0.5,
    lead: 4.4,
    cut: fan(at(x), at(foot - 3.7), 6),
  })
  cut(
    cells(
      x - half * 0.8,
      foot,
      x - half * 0.86,
      foot - 1.5,
      x - half * 0.3,
      foot - 1.2,
      x + half * 0.3,
      foot - 1.2,
      x + half * 0.86,
      foot - 1.6,
      x + half * 0.8,
      foot,
    ),
    {
      colors: LINEN,
      light: 0.46,
      unlit: 0.62,
      isSoft: true,
      cut: strips(0.4, 90),
      lead: 5,
    },
  )
}

const pane = (cut: Cutter, x: number) => {
  cut(arch(at(x), at(9), at(4), at(6.4)), {
    colors: OAK,
    light: 0.42,
    cut: fan(at(x), at(6), 12),
    lead: 6,
  })
  cut(arch(at(x), at(8.7), at(3.2), at(5.7)), {
    colors: ["#33508a", "#3a5a96", "#2d467c"],
    light: 0.6,
    unlit: 0.42,
    shines: true,
    cut: shards(84, x),
    lead: 5,
  })
}

/** The Dormitory of Stones: a hall so long that the far end is in another dream. */
export const dormitory: Character = {
  hues: {
    wall: ["#33395e", "#3b426a", "#2c3254", "#454c78"],
    column: ["#565e88", "#606892"],
    niche: ["#3e466e", "#485078"],
    deep: ["#1c2040", "#222648"],
  },
  stone: ["#403c58", "#484462", "#38344e", "#524e6e"],
  window: null,
  windowsAt: [],
  shine: { x: at(MOON.x), y: at(MOON.y) },
  sun: { x: at(MOON.x), y: -400 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  boards: OAK,
  back(cut) {
    slab(cut, [0, 2, 96, 15], {
      colors: ["#30365a", "#383e66", "#2a2f50", "#424872"],
      light: byMoon,
      unlit: 0.62,
      cut: strips(0, 150),
      inner: 2.4,
    })
    for (const x of [5, 12.5, 20.5, 29.5, 64.5, 73, 80.5, 89]) pane(cut, x)
    moon(cut)
    bed(cut, 15, 15, 6)
    bed(cut, 23.5, 15, 6)
    bed(cut, 69.5, 15, 6)
    bed(cut, 78, 15, 6)
    for (const [left, right, row, foot] of [
      [12, 17, 12, 15],
      [18, 24, 9, 15],
      [26, 31, 8, 13],
      [37, 42, 9, 12],
      [52, 57, 9, 12],
      [67, 72, 12, 15],
      [73, 79, 9, 15],
      [80, 85, 12, 15],
    ]) {
      for (const x of [left + 0.35, right - 0.35]) {
        beam(cut, [x, row + 0.4, x, foot], [7, 10], {
          colors: OAK,
          light: 0.5,
          cut: strips(Math.PI / 2, 64),
        })
      }
    }
    // Stars on strings, for those who are afraid of the dark
    range(4, 92, 5.5).forEach((x, i) => {
      if (Math.abs(x - MOON.x) < 9) return
      const y = 3.2 + (i % 3) * 0.7
      beam(cut, [x, 2, x, y], 1.6, { colors: OAK, lead: 2 })
      cut(cells(x, y - 0.4, x + 0.3, y, x, y + 0.4, x - 0.3, y), {
        colors: ["#e8d090"],
        light: 0.8,
        unlit: 0.4,
        shines: true,
        lead: 3.6,
      })
    })
  },
}
