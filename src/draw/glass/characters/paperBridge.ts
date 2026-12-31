import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const PAPER = ["#d8ccb4", "#ccbea4", "#e0d4be", "#c4b8a4"]
const SHADE = ["#8a86a0", "#7e7c9a", "#9490a6"]
const INK = ["#5a6a9c", "#4e5e90"]
const MAST = ["#8a6458", "#7a584e", "#9a7264"]
const SEA = ["#2a6a94", "#245f88", "#347aa2", "#2a5a86"]
const FOAM = ["#8ac8d8", "#a8dce0"]
const DUSK = ["#6a5a9c", "#7a64a4", "#8a6ea8", "#5e5494"]
const GLOW = ["#f0b878", "#f4c890", "#e8a878", "#f8dca4"]
const TEAL = ["#4aa0a8", "#3e909c"]
const DECK = 22 * 60

/** A sheet that hangs from its yard, folded in squares, with the wind in it. */
const sail = (
  cut: Cutter,
  x: number,
  top: number,
  wide: number,
  high: number,
) => {
  const half = wide / 2
  cut(
    [
      x - half,
      top,
      x + half,
      top,
      x + half * 1.18,
      top + high * 0.5,
      x + half * 1.08,
      top + high,
      x,
      top + high * 0.9,
      x - half * 0.92,
      top + high,
      x - half * 0.82,
      top + high * 0.5,
    ],
    {
      colors: PAPER,
      light: 0.52,
      unlit: 0.62,
      cut: (px, py) => {
        const bulge = Math.sin(((py - top) / high) * Math.PI) * 26
        return (
          Math.floor((py - top) / (high / 4)) * 9 +
          Math.floor((px - x + half - bulge) / (wide / 4))
        )
      },
      lead: 6,
    },
  )
  // The lines that it is ruled with
  for (const part of [0.2, 0.34, 0.6, 0.74]) {
    const y = top + high * part
    const out = Math.sin(part * Math.PI) * 20
    cut(limb([x - half * 0.7 + out, y, x + half * 0.76 + out, y + 5], [3, 3]), {
      colors: INK,
      light: 0.5,
      unlit: 0.6,
      lead: 1.5,
    })
  }
}

/** A fish of a few panes, that swims this way. */
const fish = (cut: Cutter, x: number, y: number, long: number, way: 1 | -1) => {
  const at = (points: readonly number[]) =>
    points.map((value, i) =>
      i & 1 ? y + value * long : x + way * value * long,
    )
  const look = { colors: FOAM, light: 0.54, unlit: 0.64, lead: 5 }
  cut(at([-0.42, 0, -0.72, -0.24, -0.62, 0, -0.72, 0.24]), look)
  cut(at([0.5, 0, 0.25, -0.2, -0.1, -0.24, -0.45, 0, -0.1, 0.24, 0.25, 0.2]), {
    ...look,
    cut: strips(0, long * 0.2),
  })
  cut(ellipse(x + way * long * 0.3, y - long * 0.04, 6, 6, 10), {
    colors: ["#e8dca8"],
    light: 0.6,
    lead: 3,
  })
}

const crate = (
  cut: Cutter,
  left: number,
  top: number,
  wide: number,
  high: number,
) => {
  const wood = { colors: MAST, light: 0.48, unlit: 0.62 }
  cut(box(left, top, wide, high), { ...wood, cut: strips(0, wide / 4) })
  cut(
    limb([left + 16, top + high - 16, left + wide - 16, top + 16], [11, 11]),
    {
      ...wood,
      light: 0.55,
      cut: strips(0.6, 90),
      lead: 5,
    },
  )
  cut(box(left, top, wide, 20), { ...wood, light: 0.55, cut: strips(0, 60) })
  cut(box(left, top + high - 20, wide, 20), {
    ...wood,
    light: 0.55,
    cut: strips(0, 60),
  })
}

/** A harbor at dusk, and a ship in it, folded out of a letter. */
export const paperBridge: Character = {
  hues: {
    wall: DUSK,
    column: ["#8a7aa8", "#9484b0"],
    niche: ["#3e3c78", "#464482"],
    deep: ["#2c3064", "#343870"],
  },
  stone: ["#5a5a80", "#505074", "#66668a", "#565a7e"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  boards: ["#c0a078", "#ccac84", "#b2926c"],
  shine: { x: 3840, y: 1200 },
  sun: { x: 3300, y: -500 },
  back(cut) {
    // The evening: rings around a sun that has nearly gone
    const sun = { x: 3950, y: 1500 }
    cut(box(60, 60, 5640, 1700), {
      colors: DUSK,
      light: 0.42,
      unlit: 0.58,
      cut: (x, y) => {
        const far = Math.hypot(x - sun.x, (y - sun.y) * 1.3)
        const ring = Math.floor(far / 190)
        const turn = Math.atan2(y - sun.y, x - sun.x)
        return ring * 90 + Math.floor((turn + 4) * (ring + 2) * 1.15)
      },
      inner: 2.4,
    })
    cut(ellipse(sun.x, sun.y, 640, 520, 60), {
      colors: ["#c88a98", "#b87c98", "#d49a98"],
      light: 0.52,
      unlit: 0.5,
      cut: fan(sun.x, sun.y, 26, [430]),
      shines: true,
      lead: 5,
    })
    cut(ellipse(sun.x, sun.y, 330, 310, 60), {
      colors: GLOW,
      light: 0.8,
      unlit: 0.44,
      cut: fan(sun.x, sun.y, 18, [150, 240]),
      shines: true,
      lead: 6,
    })
    // Stars, cut out with a punch
    for (let i = 0; i < 26; i += 1) {
      const x = 160 + ((i * 1177) % 5400)
      const y = 110 + ((i * 389) % 640)
      cut(
        [
          x,
          y - 13,
          x + 5,
          y - 4,
          x + 13,
          y,
          x + 5,
          y + 4,
          x,
          y + 13,
          x - 5,
          y + 4,
          x - 13,
          y,
          x - 5,
          y - 4,
        ],
        {
          colors: ["#e8dca8"],
          light: 0.6,
          unlit: 0.6,
          lead: 3,
        },
      )
    }
    // Clouds like torn strips of paper
    for (const [x, y, wide] of [
      [420, 620, 620],
      [2960, 330, 560],
      [4080, 560, 760],
      [4980, 300, 520],
      [3300, 860, 520],
    ]) {
      cut(
        [
          x,
          y,
          x + wide * 0.2,
          y - 32,
          x + wide * 0.5,
          y - 48,
          x + wide * 0.8,
          y - 26,
          x + wide,
          y,
          x + wide * 0.72,
          y + 22,
          x + wide * 0.3,
          y + 18,
        ],
        {
          colors: SHADE,
          light: 0.52,
          unlit: 0.6,
          cut: strips(0.2, 96),
          lead: 5,
        },
      )
    }
    // The sea outside, and what has come in through the leaks
    const sea = {
      colors: SEA,
      light: 0.46,
      unlit: 0.62,
      cut: (x: number, y: number) =>
        Math.floor((y + Math.sin(x / 110) * 15) / 58) * 80 +
        Math.floor((x + Math.sin(y / 70) * 60) / 180),
      inner: 2.2,
    }
    cut(box(60, 1560, 5640, 480), sea)
    // Under the rock: the anchor of the last ship that left, and who lives there now
    const iron = { colors: SHADE, light: 0.52, unlit: 0.62, lead: 7 }
    cut(limb([4960, 1990, 4870, 1790], [15, 12]), {
      ...iron,
      cut: strips(1.1, 62),
    })
    cut(
      limb(
        [4800, 1900, 4850, 1990, 4960, 2010, 5060, 1950, 5070, 1850],
        [6, 15, 19, 15, 6],
      ),
      { ...iron, cut: strips(0, 70) },
    )
    cut(limb([4810, 1850, 4950, 1800], [9, 9]), { ...iron, cut: strips(0, 48) })
    cut(ellipse(4860, 1762, 32, 32, 24), {
      ...iron,
      cut: fan(4860, 1762, 8, [18]),
    })
    fish(cut, 4560, 1880, 120, 1)
    fish(cut, 5290, 1830, 150, -1)
    fish(cut, 5440, 1930, 90, -1)
    fish(cut, 520, 1800, 130, 1)
    fish(cut, 690, 1880, 84, 1)
    // The hold: ribs, and a lantern light between them
    cut(
      [1080, 1380, 4080, 1380, 4050, 1880, 3960, 2040, 1200, 2040, 1110, 1880],
      {
        colors: ["#6a5870", "#5e4e68", "#766278"],
        light: 0.42,
        unlit: 0.62,
        cut: bricks(210, 70, 5),
        inner: 2.4,
        lead: 7,
      },
    )
    for (let i = 0; i < 9; i += 1) {
      const x = 1290 + i * 320
      cut(limb([x, 1380, x + (i - 4) * -8, 2040], [14, 18]), {
        colors: MAST,
        light: 0.48,
        unlit: 0.62,
        cut: strips(Math.PI / 2, 92),
        lead: 6,
      })
    }
    for (const x of [1770, 2090, 3370, 2730]) {
      cut(ellipse(x, 1530, 52, 52, 30), {
        colors: MAST,
        light: 0.54,
        cut: fan(x, 1530, 10),
      })
      cut(ellipse(x, 1530, 37, 37, 30), {
        colors: GLOW,
        light: 0.66,
        unlit: 0.5,
        cut: fan(x, 1530, 4),
        shines: true,
        lead: 5,
      })
    }
    cut(
      [
        1150, 1950, 1700, 1934, 2300, 1954, 2900, 1934, 3500, 1952, 4010, 1936,
        3960, 2040, 1200, 2040,
      ],
      { ...sea, light: 0.5 },
    )
    cut(
      limb(
        [
          1150, 1950, 1700, 1934, 2300, 1954, 2900, 1934, 3500, 1952, 4010,
          1936,
        ],
        [4, 6, 6, 6, 6, 4],
      ),
      {
        colors: FOAM,
        light: 0.58,
        cut: strips(0, 120),
        lead: 3,
      },
    )
    // Cargo, which is letters too
    crate(cut, 1440, 1876, 300, 164)
    crate(cut, 1680, 1696, 300, 180)
    crate(cut, 1700, 1876, 270, 164)
    crate(cut, 1560, 1516, 420, 180)
    crate(cut, 1560, 1696, 120, 180)
    crate(cut, 3360, 1876, 300, 164)
    crate(cut, 3120, 1696, 300, 180)
    crate(cut, 3130, 1876, 230, 164)
    crate(cut, 3000, 1516, 420, 180)
    crate(cut, 3000, 1696, 120, 344)
    // Bow and stern, folded to points
    cut([1090, DECK + 8, 800, DECK - 220, 1080, DECK + 210, 1130, 1760], {
      colors: PAPER,
      light: 0.54,
      unlit: 0.62,
      cut: shards(170, 4),
      lead: 8,
    })
    cut([4070, 1150, 4330, 960, 4170, 1400, 4060, 1760], {
      colors: PAPER,
      light: 0.54,
      unlit: 0.62,
      cut: shards(170, 9),
      lead: 8,
    })
    // Sails first, then what they hang from
    sail(cut, 1880, 640, 380, 300)
    sail(cut, 1500, 820, 330, 300)
    sail(cut, 2800, 640, 460, 300)
    sail(cut, 2400, 820, 350, 300)
    sail(cut, 2920, 272, 360, 300)
    for (const [x, top] of [
      [1680, 470],
      [2580, 130],
    ]) {
      cut(limb([x, DECK, x, top], [23, 13]), {
        colors: MAST,
        light: 0.56,
        unlit: 0.66,
        cut: strips(Math.PI / 2, 104),
        lead: 7,
      })
      cut([x, top - 34, x + 130, top - 6, x, top + 30], {
        colors: TEAL,
        light: 0.58,
        cut: strips(0, 44),
        lead: 5,
      })
    }
    // Shrouds, from the mastheads to the deck
    for (const [x, y, to] of [
      [1680, 500, 1180],
      [2580, 170, 1960],
      [2580, 170, 3480],
      [1680, 500, 2080],
    ]) {
      cut(limb([x, y, to, DECK], [4, 4]), {
        colors: MAST,
        light: 0.5,
        cut: strips(1, 88),
        lead: 3,
      })
    }
    // Hatches are rope nets, and yards have a sail rolled up on them.
    for (const [left, long] of [
      [1680, 300],
      [3120, 180],
    ]) {
      cut(box(left, DECK + 16, long, 16), {
        colors: MAST,
        light: 0.62,
        cut: strips(0, 30),
        inner: 1.8,
      })
    }
    for (const [row, from, to] of [
      [19, 37, 43],
      [16, 43, 51],
      [13, 37, 43],
      [10, 43, 51],
      [7, 39, 45],
      [4, 43, 53],
      [19, 23, 28],
      [16, 28, 34],
      [13, 22, 28],
      [10, 28, 34],
    ]) {
      const y = row * 60
      cut(box(from * 60, y + 16, (to - from) * 60, 14), {
        colors: MAST,
        light: 0.62,
        unlit: 0.7,
        cut: strips(0, 74),
      })
      const wide = (to - from) * 60
      if (row === 7) {
        // The nest for whoever looks out
        cut(
          [
            from * 60 + 6,
            y + 30,
            to * 60 - 6,
            y + 30,
            to * 60 - 50,
            y + 104,
            from * 60 + 50,
            y + 104,
          ],
          {
            colors: MAST,
            light: 0.6,
            cut: strips(0, 40),
          },
        )
      } else {
        cut(
          [
            from * 60 + 14,
            y + 30,
            to * 60 - 14,
            y + 30,
            to * 60 - 34,
            y + 54,
            from * 60 + 34,
            y + 54,
          ],
          {
            colors: PAPER,
            light: 0.6,
            unlit: 0.7,
            cut: strips(0, wide / 7),
            lead: 5,
          },
        )
      }
    }
    // Posts in the water, with planks, and a gangway
    for (const [x, top] of [
      [855, 1330],
      [1050, 1330],
      [4230, 1330],
      [4410, 1330],
      [4120, 1690],
    ]) {
      cut(limb([x, 2040, x, top], [16, 16]), {
        colors: MAST,
        light: 0.56,
        unlit: 0.66,
        cut: strips(Math.PI / 2, 76),
      })
    }
    for (const [row, from, to] of [
      [22, 14, 18],
      [25, 14, 18],
      [28, 14, 18],
      [31, 14, 18],
      [19, 68, 74],
      [22, 70, 74],
      [25, 70, 74],
      [28, 68, 74],
      [31, 68, 72],
    ]) {
      cut(box(from * 60, row * 60 + 16, (to - from) * 60, 17), {
        colors: MAST,
        light: 0.62,
        unlit: 0.7,
        cut: strips(0, 60),
      })
    }
  },
  front(cut) {
    const paper = { colors: PAPER, light: 0.6, unlit: 0.7 }
    // The keeper lives in the rock, and is at home.
    for (const [x, y, wide] of [
      [4770, 1290, 52],
      [5020, 1160, 44],
      [5240, 1330, 60],
      [5420, 1050, 44],
      [4980, 1500, 44],
    ]) {
      cut(arch(x, y + wide, wide * 2.5, wide * 3), {
        colors: MAST,
        light: 0.4,
        cut: fan(x, y - wide, 11),
      })
      cut(arch(x, y + wide, wide * 1.7, wide * 2.5), {
        colors: GLOW,
        light: 0.5,
        unlit: 0.6,
        cut: (px, py) => (px < x ? 0 : 1) + (py < y - wide * 0.4 ? 2 : 0),
        lead: 5,
      })
    }
    // The deck and the two sides of the hull, with a fold every few cells
    const folds = (x: number, y: number) =>
      Math.floor((x + (y - DECK) * 0.8) / 156) * 2 + (y > DECK + 72 ? 1 : 0)
    for (const [left, right] of [
      [1080, 1680],
      [1980, 3120],
      [3300, 4080],
    ]) {
      cut(box(left, DECK + 16, right - left, 104), { ...paper, cut: folds })
      cut(limb([left + 10, DECK + 74, right - 10, DECK + 74], [4, 4]), {
        colors: INK,
        light: 0.6,
        cut: strips(0, 120),
        lead: 2,
      })
    }
    for (const x of [1080, 3960]) {
      cut(box(x, 1440, 120, 360), { ...paper, cut: shards(110, x) })
      cut(
        [
          x,
          1790,
          x + 40,
          1770,
          x + 66,
          1796,
          x + 96,
          1774,
          x + 120,
          1790,
          x + 120,
          1808,
          x,
          1808,
        ],
        {
          ...paper,
          cut: strips(0, 40),
        },
      )
    }
    // The stern, which goes up in a slope
    cut(
      [3300, DECK + 14, 3664, DECK - 164, 4080, DECK - 164, 4080, DECK + 14],
      {
        ...paper,
        cut: (x, y) =>
          Math.floor((x + (DECK - y) * 0.6) / 128) * 2 + (y > 1240 ? 1 : 0),
      },
    )
    for (const x of [3760, 3920]) {
      cut(box(x, 1214, 74, 66), {
        colors: GLOW,
        light: 0.66,
        unlit: 0.6,
        cut: strips(0, 37),
      })
    }
  },
}
