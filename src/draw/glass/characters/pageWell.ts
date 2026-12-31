import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const MOSS = ["#4a8a7a", "#3e7a70", "#5a9a80"]
const STONES = ["#4f7488", "#46687e", "#5a8092", "#4a6e88"]
const PAPER = ["#d8ccb4", "#ccbfa6", "#e2d8c4"]
const INK = ["#4a4a8c", "#5a5aa0"]
const COVER = ["#8a5a9c", "#7a4e90", "#9a68a8"]
const GOLD = ["#c89a4a", "#b88a3e"]
const WOOD = ["#8a6a5a", "#7a5c50", "#9a7864"]
const SPINE = 960

/** A corbel under the end of a stone that sticks out of the wall. */
const corbel = (cut: Cutter, x: number, y: number, way: 1 | -1, long: number) =>
  cut(
    [
      x,
      y + 16,
      x + way * long,
      y + 16,
      x + way * (long - 14),
      y + 44,
      x + way * long * 0.45,
      y + 62,
      x,
      y + 104,
    ],
    {
      colors: STONES,
      light: 0.62,
      unlit: 0.7,
      cut: (px, py) => (py < y + 44 ? Math.floor((px + 6000) / 62) : 1),
      lead: 6,
    },
  )

/** A fish of a few panes, that swims this way. */
const fish = (cut: Cutter, x: number, y: number, long: number, way: 1 | -1) => {
  const at = (points: readonly number[]) =>
    points.map((value, i) =>
      i & 1 ? y + value * long : x + way * value * long,
    )
  const look = {
    colors: ["#6aa8c0", "#5a98b4"],
    light: 0.54,
    unlit: 0.64,
    lead: 5,
  }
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

/** What she wrote and drew: lines of ink, and some small pictures. */
const writing = (cut: Cutter, left: number, right: number, y: number) => {
  for (let row = 0; row < 5; row += 1) {
    let x = left + 10
    let word = row * 3 + Math.round(left)
    while (x < right - 60) {
      const long = 34 + ((word * 29) % 58)
      const top = y + row * 30 + ((word * 7) % 5)
      cut(limb([x, top, x + long / 2, top + 3, x + long, top - 2], [3, 4, 2]), {
        colors: INK,
        light: 0.55,
        unlit: 0.6,
        lead: 1.5,
      })
      x += long + 22
      word += 1
    }
  }
}

/** A round well of old stone, a hand's breadth of sky above, and the dark below. */
export const pageWell: Character = {
  hues: {
    wall: STONES,
    column: ["#5a8296", "#64889a"],
    niche: ["#2c4a6c", "#345474"],
    deep: ["#1e3450", "#243c5a"],
  },
  stone: ["#30506a", "#2a4860", "#385a72", "#345068"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  shine: { x: SPINE, y: 90 },
  sun: { x: SPINE - 180, y: -560 },
  back(cut) {
    // The wall is round: its stones are narrower to the sides.
    cut(box(60, 60, 1800, 1980), {
      colors: STONES,
      light: 0.4,
      unlit: 0.6,
      cut: (x, y) => {
        const course = Math.floor(y / 74)
        const round = Math.asin(Math.max(-1, Math.min(1, (x - SPINE) / 940)))
        return course * 80 + Math.floor(round * 6.4 + (course % 2) * 0.5 + 20)
      },
      inner: 2.4,
    })
    // The sky, a long way up
    cut(ellipse(SPINE, 78, 560, 96, 44), {
      colors: MOSS,
      light: 0.56,
      cut: fan(SPINE, 78, 30),
      lead: 7,
    })
    cut(ellipse(SPINE, 68, 500, 72, 44), {
      colors: ["#a8dcf0", "#c4e8f4", "#90cce8", "#d8f0f2"],
      light: 0.92,
      unlit: 0.44,
      cut: fan(SPINE, 40, 16, [150, 320]),
      shines: true,
      lead: 6,
    })
    // Ferns and moss hang from between the stones
    for (const [x, y, long] of [
      [470, 190, 210],
      [1500, 170, 260],
      [620, 160, 130],
      [1290, 176, 140],
      [230, 1000, 150],
      [1700, 930, 170],
    ]) {
      for (const aside of [-26, 0, 26]) {
        cut(
          limb(
            [
              x,
              y,
              x + aside * 0.8,
              y + long * 0.5,
              x + aside * 1.6,
              y + long * (aside ? 0.8 : 1),
            ],
            [9, 13, 3],
          ),
          {
            colors: MOSS,
            light: 0.52,
            unlit: 0.6,
            cut: strips(1.35, 38),
            lead: 4,
          },
        )
      }
    }
    // The diary stands open, and leans on the wall. Nobody has read the end of it.
    for (const side of [-1, 1] as const) {
      const at = (x: number) => SPINE + side * x
      cut(
        [
          at(0),
          1090,
          at(560),
          1090,
          at(588),
          700,
          at(420),
          662,
          at(210),
          672,
          at(0),
          716,
        ],
        {
          colors: COVER,
          light: 0.5,
          unlit: 0.62,
          cut: shards(130, 5),
          lead: 7,
        },
      )
      cut(
        [
          at(0),
          1090,
          at(530),
          1090,
          at(556),
          722,
          at(410),
          686,
          at(210),
          696,
          at(0),
          740,
        ],
        {
          colors: PAPER,
          light: 0.5,
          unlit: 0.62,
          cut: (x, y) =>
            Math.floor((y + Math.abs(x - SPINE) * 0.05) / 92) * 9 +
            Math.floor(Math.abs(x - SPINE) / 185),
          lead: 6,
        },
      )
    }
    writing(cut, 450, 900, 760)
    writing(cut, 450, 760, 930)
    writing(cut, 1230, 1460, 750)
    writing(cut, 1020, 1470, 940)
    // Her drawing of the well, with herself in it
    cut(ellipse(1110, 830, 64, 74, 26), {
      colors: INK,
      light: 0.5,
      unlit: 0.6,
      cut: fan(1110, 830, 12, [44]),
      lead: 3,
    })
    cut(ellipse(1110, 836, 34, 38, 20), {
      colors: ["#c8b890"],
      light: 0.56,
      lead: 3,
    })
    for (const x of [1098, 1122]) {
      cut(ellipse(x, 830, 5, 6, 10), { colors: INK, light: 0.4, lead: 1 })
    }
    // Below the book is water, a last ring of light on it, and all she lost
    cut(box(120, 1500, 1680, 540), {
      colors: ["#234a78", "#2a5688", "#1f4270", "#305f92"],
      light: 0.42,
      unlit: 0.62,
      cut: (x, y) =>
        Math.floor((y + Math.sin(x / 120) * 16) / 54) * 40 +
        Math.floor((x + Math.sin(y / 60) * 40) / 190),
      inner: 2.2,
    })
    for (const [x, y, wide] of [
      [960, 1540, 420],
      [780, 1640, 250],
      [1180, 1700, 300],
    ]) {
      cut(limb([x - wide, y, x, y + 14, x + wide, y], [2, 8, 2]), {
        colors: ["#8fd0e8", "#b4e4f0"],
        light: 0.62,
        cut: strips(0, 92),
        lead: 3,
      })
    }
    fish(cut, 470, 1690, 130, 1)
    fish(cut, 1420, 1610, 150, -1)
    fish(cut, 1530, 1730, 80, -1)
    // Her pen, as long as the well is wide, went down first.
    cut(limb([420, 2030, 1180, 1420], [13, 20]), {
      colors: ["#7a68b8", "#6a5aa8", "#8a78c4"],
      light: 0.56,
      cut: strips(-0.67, 96),
      lead: 7,
    })
    cut([1150, 1440, 1204, 1402, 1240, 1370, 1176, 1410], {
      colors: GOLD,
      light: 0.6,
    })
    cut([428, 2020, 400, 1960, 470, 1890, 520, 1950], {
      colors: GOLD,
      light: 0.6,
      cut: strips(-0.6, 32),
    })
  },
  front(cut) {
    // The rope of the bucket that never came up again
    cut(limb([SPINE, 60, SPINE, 226], [7, 7]), {
      colors: GOLD,
      light: 0.62,
      cut: strips(1.3, 26),
      lead: 4,
    })
    cut(limb([800, 262, 866, 150, SPINE, 104, 1054, 150, 1120, 262], [6, 6]), {
      colors: GOLD,
      light: 0.62,
      cut: strips(0.4, 50),
      lead: 4,
    })
    cut([780, 255, 1140, 255, 1102, 372, 818, 372], {
      colors: WOOD,
      light: 0.62,
      unlit: 0.7,
      cut: strips(0, 47),
    })
    cut([776, 292, 1144, 292, 1136, 316, 784, 316], {
      colors: GOLD,
      light: 0.62,
      cut: strips(0, 72),
    })
    // Loose pages, strung up to dry on two threads
    for (const [left, right, from, to] of [
      [785, 895, 372, 548],
      [965, 895, 552, 730],
      [965, 895, 742, 910],
      [900, 1020, 1216, 1746],
    ]) {
      for (const x of [left, right]) {
        cut(limb([x, from, x, to - 12], [2.5, 2.5]), {
          colors: GOLD,
          light: 0.62,
          cut: strips(Math.PI / 2, 60),
          lead: 2.5,
        })
      }
    }
    // What sticks out of the wall
    for (const [row, long] of [
      [16, 180],
      [13, 300],
      [10, 420],
      [7, 300],
      [4, 600],
      [27, 240],
      [30, 360],
    ]) {
      corbel(cut, 60, row * 60, 1, long)
    }
    for (const [row, long] of [
      [16, 180],
      [13, 300],
      [10, 300],
      [7, 360],
      [4, 600],
      [27, 240],
      [30, 360],
    ]) {
      corbel(cut, 1860, row * 60, -1, long)
    }
    for (const [row, long] of [
      [21, 240],
      [24, 300],
    ]) {
      corbel(cut, 120, row * 60, 1, long)
      corbel(cut, 1800, row * 60, -1, long)
    }
    // The book: two halves of many pages, in a cover with gilded corners
    for (const side of [-1, 1] as const) {
      const at = (x: number) => SPINE + side * x
      cut([at(0), 1096, at(540), 1096, at(540), 1172, at(0), 1172], {
        colors: PAPER,
        light: 0.62,
        unlit: 0.72,
        cut: (x, y) =>
          Math.floor((y - 1096) / 13) * 9 +
          Math.floor((x + Math.floor(y / 13) * 97) / 210),
        inner: 1.6,
      })
      cut([at(0), 1168, at(556), 1168, at(566), 1206, at(0), 1206], {
        colors: COVER,
        light: 0.6,
        unlit: 0.7,
        cut: strips(0, 118),
      })
      cut([at(500), 1160, at(572), 1160, at(572), 1212, at(470), 1212], {
        colors: GOLD,
        light: 0.66,
        unlit: 0.7,
        cut: shards(40, 3),
      })
      // Its pages are held fast by the roots of the well.
      cut(
        limb(
          [
            at(900),
            1010,
            at(700),
            1130,
            at(560),
            1190,
            at(380),
            1230,
            at(300),
            1216,
          ],
          [18, 15, 13, 10, 5],
        ),
        {
          colors: ["#6a5a6c", "#5c4e62"],
          light: 0.6,
          unlit: 0.7,
          cut: strips(0.6, 70),
        },
      )
    }
    cut(
      [SPINE - 34, 1084, SPINE + 34, 1084, SPINE + 26, 1216, SPINE - 26, 1216],
      {
        colors: COVER,
        light: 0.66,
        cut: strips(Math.PI / 2, 34),
      },
    )
    // Ledges for who climbs up from the water: a comb, and a pair of spectacles
    cut(limb([570, 2040, 640, 1900], [16, 16]), {
      colors: GOLD,
      light: 0.6,
      cut: strips(1, 40),
    })
    cut(limb([740, 2040, 680, 1900], [16, 16]), {
      colors: GOLD,
      light: 0.6,
      cut: strips(1, 40),
    })
    cut(limb([1170, 2040, 1240, 1900], [16, 16]), {
      colors: GOLD,
      light: 0.6,
      cut: strips(1, 40),
    })
    cut(limb([1340, 2040, 1280, 1900], [16, 16]), {
      colors: GOLD,
      light: 0.6,
      cut: strips(1, 40),
    })
    for (const x of [540, 1140]) {
      cut(box(x, 1875, 240, 22), {
        colors: WOOD,
        light: 0.62,
        cut: bricks(60, 22, 1),
      })
    }
  },
}
