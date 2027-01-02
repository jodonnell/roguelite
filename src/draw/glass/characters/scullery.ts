import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const CHINA = ["#c4d8ff", "#b0caff", "#d8e6ff", "#bcd2ff"]
const BLUE = ["#2c62f0", "#3c74fc"]
const COPPER = ["#f08440", "#e07434", "#fc9850"]
const WOOD = ["#8c4a7c", "#7c406e", "#9c568a"]
const PANE = ["#2a5ce0", "#2450cc", "#3a70ec", "#1e48b8"]
const TILES = ["#1c8c94", "#18808c", "#249ca0", "#1a7488"]
const MOON = { x: 2460, y: 1470 }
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

/** Small pictures in blue on white, of what giants wash up after. */
const PICTURES: readonly ((cut: Cutter, x: number, y: number) => void)[] = [
  // A fish
  (cut, x, y) => {
    cut(ellipse(x - 8, y, 26, 14, 14), paint)
    cut([x + 14, y, x + 36, y - 16, x + 30, y, x + 36, y + 16], paint)
  },
  // A tulip
  (cut, x, y) => {
    cut([x - 3, y, x + 3, y, x + 3, y + 36, x - 3, y + 36], paint)
    cut(
      [
        x - 18,
        y - 30,
        x - 8,
        y - 16,
        x,
        y - 32,
        x + 8,
        y - 16,
        x + 18,
        y - 30,
        x + 16,
        y + 2,
        x,
        y + 10,
        x - 16,
        y + 2,
      ],
      paint,
    )
    cut([x + 4, y + 30, x + 24, y + 4, x + 20, y + 26], paint)
  },
  // A ship
  (cut, x, y) => {
    cut([x - 32, y + 12, x + 34, y + 12, x + 20, y + 30, x - 22, y + 30], paint)
    cut([x - 2, y - 34, x - 2, y + 6, x - 28, y + 6], paint)
    cut([x + 4, y - 26, x + 28, y + 6, x + 4, y + 6], paint)
  },
]
/** Where a tile has a picture, in tiles */
const PAINTED_TILES = [
  [2, 3],
  [10, 3],
  [12, 5],
  [3, 10],

  [13, 9],
  [9, 12],
  [3, 8],
  [12, 14],
  [14, 11],
  [9, 15],
  [15, 14],
  [28, 13],
  [27, 15],
  [29, 16],
  [14, 16],
  [12, 2],
  [2, 13],

  [5, 11],
] as const

const tile = (cut: Cutter, x: number, y: number, which: number) => {
  cut(box(x + 7, y + 7, 106, 106), { ...glaze, light: 0.42, lead: 4 })
  PICTURES[which](cut, x + 60, y + 60)
}

/** It fell asleep over the washing up. */
const moon = (cut: Cutter) => {
  const { x, y } = MOON
  cut(ellipse(x, y, 104, 104, 36), {
    colors: ["#ffe89c", "#ffdc80", "#fff2bc"],
    light: 0.95,
    unlit: 0.5,
    cut: fan(x - 16, y + 10, 7, [70]),
    shines: true,
    lead: 6,
  })
  const line = { colors: ["#4a2c50"], light: 0.3, lead: 3 }
  for (const side of [-1, 1])
    cut(
      limb(
        [
          x + side * 42 - 20,
          y - 16,
          x + side * 42,
          y - 6,
          x + side * 42 + 20,
          y - 16,
        ],
        [2, 6, 2],
      ),
      line,
    )
  cut(limb([x - 26, y + 36, x, y + 50, x + 26, y + 36], [2, 6, 2]), line)
}

/** The kitchen of giants at night, with a moon over the sink. */
export const scullery: Character = {
  hues: {
    wall: TILES,
    column: ["#3ca4ac", "#48b0b4"],
    niche: ["#14606c", "#186874"],
    deep: ["#10485c", "#145064"],
  },
  stone: ["#2c3c84", "#283678", "#344690", "#22306c"],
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
      colors: TILES,
      // The moon shines in, and the farther up the tower, the darker it is.
      light: (x, y) =>
        0.3 +
        0.26 * Math.exp(-((x - MOON.x) ** 2 + (y - MOON.y) ** 2) / 1100 ** 2),
      unlit: 0.62,
      cut: (x, y) => Math.floor(y / 120) * 97 + Math.floor(x / 120),
      inner: 2.2,
    })
    for (const [i, [x, y]] of PAINTED_TILES.entries())
      tile(cut, x * 120, y * 120, i % PICTURES.length)
    // The window over the sink, with the moon in it
    cut(arch(2310, 1800, 720, 580), {
      colors: WOOD,
      light: 0.56,
      cut: fan(2310, 1560, 22),
      lead: 8,
    })
    cut(arch(2310, 1776, 656, 526), {
      colors: PANE,
      light: (x, y) =>
        0.46 + 0.4 * Math.exp(-Math.hypot(x - MOON.x, y - MOON.y) / 190),
      unlit: 0.42,
      cut: fan(MOON.x, MOON.y, 14, [150, 250, 360]),
      shines: true,
      lead: 6,
    })
    moon(cut)
    for (const [x, y, size] of [
      [2080, 1470, 20],
      [2190, 1350, 15],
      [2230, 1650, 18],
      [2060, 1660, 12],
      [2540, 1690, 15],
    ])
      cut(
        [
          [0, -1],
          [0.24, -0.24],
          [1, 0],
          [0.24, 0.24],
          [0, 1],
          [-0.24, 0.24],
          [-1, 0],
          [-0.24, -0.24],
        ].flatMap(([dx, dy]) => [x + dx * size, y + dy * size]),
        { colors: ["#fff0b0"], light: 0.9, unlit: 0.5, shines: true, lead: 4 },
      )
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
      [206, 130, 210, ["#f05c94", "#ffd0e0"]],
      [360, 110, 160, ["#3cc47c", "#ccf4dc"]],
      [494, 150, 240, ["#8c5cf0", "#dcccff"]],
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
    const silver = { colors: ["#c8b8f4", "#b4a4e8", "#dcccff"], light: 0.54 }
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
      colors: ["#4c2c74", "#583484"],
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
