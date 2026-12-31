import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const CHINA = ["#b9cbe4", "#a8bcdc", "#c8d6ea", "#b0c4e0"]
const BLUE = ["#4a78b8", "#5a86c4"]
const COPPER = ["#c87a4a", "#b86a40", "#d88c5a"]
const WOOD = ["#7a5a6a", "#6c4e62", "#88667a"]
const PANE = ["#8fd0e8", "#b4e4f0", "#78bce0", "#d4f2f4"]
const FLOOR = 2040

/** The plates of the tower from the lowest, by their left edge. All are as wide. */
const PLATES = [
  [480, 1860],
  [720, 1680],
  [540, 1500],
  [780, 1320],
  [600, 1140],
  [840, 960],
  [660, 780],
  [900, 600],
  [720, 420],
  [900, 240],
] as const
const WIDE = 480

const glaze = { colors: CHINA, light: 0.56, unlit: 0.62 }
const paint = { colors: BLUE, light: 0.56, unlit: 0.6, lead: 4 }

/*
 * What stands between two plates, and holds the upper one. Each has its foot at x and
 * y, and goes up by so much.
 */
type Holder = (cut: Cutter, x: number, y: number, high: number) => void

const cup: Holder = (cut, x, y, high) => {
  const top = y - high
  cut(
    limb([x + 66, top + 34, x + 118, top + 44, x + 60, top + 98], [11, 13, 10]),
    {
      ...glaze,
      cut: strips(1.1, 34),
    },
  )
  cut([x - 84, top, x + 84, top, x + 62, y - 14, x - 62, y - 14], {
    ...glaze,
    cut: fan(x, y + 60, 11, [170]),
    isSoft: true,
  })
  cut(box(x - 74, top + 40, 148, 22), { ...paint, cut: strips(0, 25) })
  cut(box(x - 44, y - 16, 88, 16), glaze)
}
const pile: Holder = (cut, x, y, high) => {
  const count = 5
  for (let i = 0; i < count; i += 1) {
    const base = y - (high / count) * i
    const wide = 92 + ((i * 37) % 28)
    const aside = ((i * 53) % 21) - 10
    cut(
      [
        x + aside - wide,
        base - high / count,
        x + aside + wide,
        base - high / count,
        x + aside + wide * 0.62,
        base,
        x + aside - wide * 0.62,
        base,
      ],
      { ...(i % 2 ? paint : glaze), cut: strips(0, 52) },
    )
  }
}
const jug: Holder = (cut, x, y, high) => {
  const top = y - high
  cut(
    limb([x - 50, top + 30, x - 108, top + 50, x - 58, y - 34], [10, 13, 10]),
    { ...paint, cut: strips(1.2, 36) },
  )
  cut(
    [
      x - 40,
      top,
      x + 74,
      top - 1,
      x + 40,
      top + 34,
      x + 74,
      y - 60,
      x + 48,
      y,
      x - 48,
      y,
      x - 74,
      y - 60,
      x - 38,
      top + 34,
    ],
    { ...glaze, cut: bricks(54, 37, 3) },
  )
  cut(ellipse(x, y - 54, 26, 26, 16), { ...paint, cut: fan(x, y - 54, 5) })
}
const eggcup: Holder = (cut, x, y, high) => {
  const top = y - high
  cut(ellipse(x, top + 58, 44, 58, 28), {
    colors: ["#e8d0b0", "#dcc09c"],
    light: 0.58,
    cut: (_, py) => (py < top + 44 ? 0 : 1),
  })
  cut([x - 62, top + 62, x + 62, top + 62, x + 28, y - 28, x - 28, y - 28], {
    ...paint,
    lead: 5,
    cut: strips(0, 31),
  })
  cut([x - 26, y - 30, x + 26, y - 30, x + 60, y, x - 60, y], glaze)
}
const pot: Holder = (cut, x, y, high) => {
  const top = y - high
  cut(limb([x + 74, y - 34, x + 116, y - 66, x + 132, top + 36], [17, 13, 9]), {
    ...glaze,
    cut: strips(1, 34),
  })
  cut(limb([x - 70, top + 44, x - 126, top + 58, x - 78, y - 26], [9, 12, 9]), {
    ...paint,
    cut: strips(1.2, 34),
  })
  cut(ellipse(x, y - 60, 96, 62, 30), {
    ...glaze,
    cut: fan(x, y - 20, 12, [64]),
  })
  cut(box(x - 58, top, 116, high - 110), { ...paint, cut: strips(0, 29) })
}
const HOLDERS: readonly Holder[] = [pile, cup, jug, eggcup, pot]

const plate = (cut: Cutter, x: number, y: number) => {
  cut(
    [
      x,
      y + 15,
      x + WIDE,
      y + 15,
      x + WIDE - 70,
      y + 38,
      x + WIDE - 150,
      y + 46,
      x + 150,
      y + 46,
      x + 70,
      y + 38,
    ],
    { ...glaze, light: 0.66, cut: strips(0, 60) },
  )
}

const pan = (cut: Cutter, x: number, y: number, size: number) => {
  cut(limb([x, y, x, y + 70], [6, 8]), {
    colors: WOOD,
    light: 0.6,
    lead: 4,
  })
  cut(ellipse(x, y + 66 + size, size, size, 26), {
    colors: COPPER,
    light: 0.6,
    cut: fan(x - 8, y + 58 + size, 7, [size * 0.62]),
  })
}

/** The kitchen of giants at night, with a moon over the sink. */
export const scullery: Character = {
  hues: {
    wall: ["#3a5a7c", "#345274", "#436488", "#3c6080"],
    column: ["#5a7a9c", "#64869c"],
    niche: ["#2c4470", "#34507c"],
    deep: ["#223660", "#283e6a"],
  },
  stone: ["#3a4a72", "#34426a", "#445480", "#2e3c62"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  boards: ["#b8d0e0", "#c6dae6", "#aac4d8"],
  shine: { x: 2310, y: 1500 },
  sun: { x: 1650, y: 300 },
  back(cut) {
    // Tiles, and here and there one with a picture on it
    cut(box(60, 60, 3720, 1980), {
      colors: ["#3a5a7c", "#345274", "#436488", "#3c6080", "#3a6684"],
      light: 0.4,
      unlit: 0.62,
      cut: (x, y) => Math.floor(y / 120) * 97 + Math.floor(x / 120),
      inner: 2.2,
    })
    for (let i = 0; i < 26; i += 1) {
      const x = 180 + ((i * 7) % 29) * 120
      const y = 240 + ((i * 5) % 15) * 120
      if (x > 1860 && y < 1200) continue
      cut([x - 26, y, x, y - 16, x + 22, y, x, y + 16], {
        ...paint,
        light: 0.5,
        lead: 3,
      })
      cut([x + 18, y, x + 40, y - 14, x + 40, y + 14], {
        ...paint,
        light: 0.5,
        lead: 3,
      })
    }
    // The window over the sink, with the moon in it
    cut(arch(2310, 1800, 720, 580), {
      colors: WOOD,
      light: 0.56,
      cut: fan(2310, 1560, 22),
      lead: 8,
    })
    cut(arch(2310, 1776, 656, 526), {
      colors: PANE,
      light: 0.72,
      unlit: 0.42,
      cut: fan(2430, 1480, 14, [130, 230, 330]),
      shines: true,
      lead: 6,
    })
    cut(ellipse(2430, 1480, 84, 84, 32), {
      colors: ["#fff4cc", "#ffe8b0", "#fff9e4"],
      light: 0.95,
      unlit: 0.5,
      cut: fan(2400, 1460, 5, [52]),
      shines: true,
      lead: 6,
    })
    cut(box(2302, 1250, 16, 526), { colors: WOOD, light: 0.56 })
    cut(box(1982, 1560, 656, 14), { colors: WOOD, light: 0.56 })
    // Cloths on a line, at the top of the shaft
    cut(limb([180, 640, 420, 676, 700, 660], [4, 4, 4]), {
      colors: ["#c8a070"],
      light: 0.6,
      cut: strips(0, 60),
      lead: 3,
    })
    for (const [x, wide, long, colors] of [
      [206, 130, 210, ["#d8a4b8", "#e4d4dc"]],
      [360, 110, 160, ["#8ac0b0", "#d4e8dc"]],
      [494, 150, 240, ["#a89cd8", "#dcd4f0"]],
    ] as const) {
      cut(
        [
          x,
          660,
          x + wide,
          672,
          x + wide - 8,
          664 + long,
          x + wide / 2,
          656 + long,
          x + 6,
          664 + long,
        ],
        {
          colors,
          light: 0.56,
          unlit: 0.6,
          cut: (px, py) =>
            Math.floor((px - x) / 37) * 12 + Math.floor((py - 660) / 37),
        },
      )
    }
    // A fork of the giants, leaning in the corner
    const silver = { colors: ["#a8a4c4", "#9894b8", "#b8b4d0"], light: 0.54 }
    cut(limb([190, FLOOR, 250, 1720], [22, 13]), {
      ...silver,
      cut: strips(1.3, 90),
    })
    cut([206, 1720, 186, 1640, 214, 1520, 330, 1536, 334, 1652, 290, 1726], {
      ...silver,
      cut: strips(0.1, 42),
      isSoft: true,
    })
    for (const i of [0, 1, 2]) {
      cut(limb([224 + i * 44, 1546, 236 + i * 46, 1400], [13, 7]), silver)
    }
    // The tower
    PLATES.forEach(([x, y], i) => {
      const below = PLATES[i - 1]
      const foot = below ? below[1] : FLOOR
      const middle = below
        ? (Math.max(x, below[0]) + Math.min(x, below[0]) + WIDE) / 2
        : x + WIDE / 2
      HOLDERS[i % HOLDERS.length](cut, middle, foot, foot - y - 44)
      plate(cut, x, y)
    })
    // What is in the cupboard
    cut(box(3120, 1200, 660, 300), {
      colors: ["#4a3a5c", "#54426a"],
      light: 0.46,
      cut: strips(0, 110),
    })
    cut(box(3120, 1320, 540, 16), {
      colors: WOOD,
      light: 0.6,
      cut: strips(0, 90),
    })
    for (const x of [3190, 3340, 3500, 3610]) {
      cut([x - 44, 1250, x + 44, 1250, x + 26, 1320, x - 26, 1320], {
        ...(x % 20 ? paint : glaze),
        light: 0.5,
        cut: strips(0, 30),
      })
    }
    // What the tap gets its water from
    cut(limb([2937, 2040, 2937, 1736], [17, 15]), {
      colors: COPPER,
      light: 0.58,
      cut: strips(Math.PI / 2, 62),
    })
    const wood = { colors: WOOD, light: 0.6, unlit: 0.7 }
    // The rack at the left, and the shelf where the pans hang
    cut(box(60, 1335, 300, 14), { ...wood, cut: strips(0, 60) })
    cut(limb([60, 1470, 320, 1350], [10, 10]), {
      ...wood,
      cut: strips(0.4, 66),
    })
    cut(box(1440, 1335, 480, 16), { ...wood, cut: strips(0, 60) })
    pan(cut, 1520, 1351, 52)
    pan(cut, 1650, 1351, 38)
    pan(cut, 1770, 1351, 60)
    cut(limb([1860, 1560, 1700, 1351], [9, 9]), {
      ...wood,
      cut: strips(1, 66),
    })
    cut(box(1440, 795, 300, 14), { ...wood, cut: strips(0, 60) })
    cut(limb([1740, 920, 1480, 806], [10, 10]), {
      ...wood,
      cut: strips(0.4, 66),
    })
    // The door of the cupboard fell open, and hangs by a chain.
    cut(box(2940, 1515, 180, 18), { ...wood, cut: strips(0, 60) })
    cut(limb([2952, 1512, 3110, 1290], [4, 4]), {
      colors: COPPER,
      light: 0.62,
      cut: strips(0.9, 24),
      lead: 3,
    })
  },
  front(cut) {
    // The sink is of china, with a rim that hangs over.
    for (const x of [1500, 2820]) {
      cut(box(x, 1875, 120, 165), {
        ...glaze,
        light: 0.6,
        cut: bricks(60, 55, 2),
      })
      cut(box(x - 14, 1860, 148, 28), {
        colors: CHINA,
        light: 0.86,
        unlit: 0.8,
        cut: strips(0, 49),
      })
    }
  },
}
