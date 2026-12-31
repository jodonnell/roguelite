import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const SAND = ["#8a7a9c", "#7c6e94", "#9688a6", "#847498"]
const LIGHT = ["#a898b4", "#9c8cae", "#b4a6be"]
const STEM = ["#4a7a5c", "#3f6c54", "#568a66"]
const LEAF = ["#4a9a6a", "#3c8a62", "#5aaa74"]
const SKY = ["#7ab8e0", "#94c8e8", "#6aa8d8", "#aed8ee"]
const WOOD = ["#8a6a5a", "#7a5c50"]

/** A column with a foot and a head, from the floor up to what it holds. */
const column = (cut: Cutter, x: number, top: number, floor: number) => {
  const stone = { colors: LIGHT, light: 0.54, unlit: 0.62 }
  cut(box(x - 17, top + 34, 34, floor - top - 58), {
    ...stone,
    cut: strips(Math.PI / 2, 88),
  })
  cut([x - 40, top, x + 40, top, x + 22, top + 38, x - 22, top + 38], {
    ...stone,
    cut: strips(0, 27),
  })
  cut(box(x - 30, floor - 26, 60, 26), { ...stone, cut: strips(0, 30) })
}

const leaves = (cut: Cutter, x: number, y: number, turn: number) => {
  for (const aside of [-0.7, 0.7]) {
    const [cos, sin] = [Math.cos(turn + aside), Math.sin(turn + aside)]
    cut(
      [
        x,
        y,
        x + cos * 34 - sin * 17,
        y + sin * 34 + cos * 17,
        x + cos * 76,
        y + sin * 76,
        x + cos * 34 + sin * 17,
        y + sin * 34 - cos * 17,
      ],
      {
        colors: LEAF,
        light: 0.56,
        unlit: 0.62,
        cut: (px, py) => ((px - x) * sin - (py - y) * cos > 0 ? 0 : 1),
        lead: 4,
      },
    )
  }
}

/** The stems of the rose: from the thorns up to each bud, and to the flower. */
const STEMS = [
  [1500, 1640, 1360, 1560, 1290, 1420, 1244, 1322],
  [2300, 1640, 2480, 1560, 2570, 1430, 2604, 1322],
  [1660, 1640, 1560, 1450, 1690, 1260, 1652, 1150],
  [2200, 1640, 2330, 1420, 2170, 1140, 2246, 960],
  [1780, 1640, 1900, 1380, 1700, 1000, 1590, 790],
  [1960, 1640, 2050, 1300, 1840, 1080, 1900, 850],
] as const

/** A cloister under the open sky, all grown over by one rose. */
export const spikeWell: Character = {
  hues: {
    wall: SAND,
    column: LIGHT,
    niche: ["#4a4a80", "#54548a"],
    deep: ["#38386c", "#404076"],
  },
  stone: ["#6a5a80", "#5e5076", "#76668a", "#64567c"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  boards: ["#a89cc0", "#b4a8ca", "#9c90b6"],
  shine: { x: 1920, y: 260 },
  sun: { x: 1620, y: -560 },
  back(cut) {
    // The walk around the court, in the shade
    cut(box(60, 60, 3720, 1980), {
      colors: ["#4c4680", "#443f76", "#565088", "#4a4a84"],
      light: 0.4,
      unlit: 0.62,
      cut: bricks(176, 88, 6),
      inner: 2.2,
    })
    // The open sky over the court, and the far side of the cloister below it
    cut(box(1230, 60, 1380, 1560), {
      colors: SKY,
      light: 0.8,
      unlit: 0.4,
      cut: (x, y) => {
        const far = Math.hypot(x - 1700, (y + 200) * 0.9)
        return (
          Math.floor(far / 170) * 60 +
          Math.floor(Math.atan2(y + 200, x - 1700) * 7)
        )
      },
      // It would throw its light only as far as the screen that it is in.
      inner: 2.6,
    })
    for (const [x, y, size] of [
      [1530, 330, 74],
      [2290, 440, 92],
      [2150, 190, 52],
    ]) {
      for (const [dx, dy, wide] of [
        [-1.35, 0, 0.62],
        [1.3, 0.02, 0.58],
        [0.55, -0.38, 0.72],
        [-0.45, -0.3, 0.86],
        [0, 0.1, 1.15],
      ]) {
        cut(
          ellipse(
            x + dx * size,
            y + dy * size,
            size * wide,
            size * Math.min(0.62, wide * 0.72),
            22,
          ),
          {
            colors: ["#d8e8f4", "#c4dcee", "#e4eef6"],
            light: 0.62,
            unlit: 0.45,
            shines: true,
            cut: strips(0.3, 74),
            lead: 4,
          },
        )
      }
    }
    cut(box(1230, 1080, 1380, 540), {
      colors: SAND,
      light: 0.46,
      unlit: 0.62,
      cut: bricks(128, 54, 9),
      inner: 2.2,
    })
    cut(box(1230, 1056, 1380, 30), {
      colors: LIGHT,
      light: 0.56,
      cut: strips(0, 96),
    })
    for (let i = 0; i < 6; i += 1) {
      const x = 1345 + i * 230
      cut(arch(x, 1600, 168, 420), {
        colors: LIGHT,
        light: 0.5,
        cut: fan(x, 1270, 16),
      })
      cut(arch(x, 1600, 124, 390), {
        colors: ["#343468", "#3c3c74"],
        light: 0.4,
        cut: fan(x, 1500, 5, [180]),
      })
    }
    // Vaults over the crypt
    for (let i = 0; i < 9; i += 1) {
      const x = 240 + i * 420
      cut(arch(x, 2040, 380, 300), {
        colors: SAND,
        light: 0.42,
        cut: fan(x, 1930, 14),
      })
      cut(arch(x, 2040, 320, 268), {
        colors: ["#38386c", "#404076", "#34346a"],
        light: 0.38,
        cut: fan(x, 2040, 7, [150]),
      })
    }
    // In the walks hang his things: a hat, a can, shears and a spade.
    for (const x of [660, 930, 2910, 3180]) {
      cut(ellipse(x, 1010, 9, 9, 12), { colors: LIGHT, light: 0.55, lead: 4 })
    }
    const straw = { colors: ["#a8925c", "#98844f"], light: 0.52, unlit: 0.62 }
    cut(ellipse(660, 1080, 104, 74, 32), { ...straw, cut: fan(660, 1080, 14) })
    cut(ellipse(660, 1070, 56, 44, 26), { ...straw, cut: fan(660, 1070, 8) })
    const tin = { colors: ["#6a8aa0", "#5e7e94"], light: 0.54, unlit: 0.62 }
    cut(limb([885, 1120, 890, 1026, 930, 1012, 972, 1030, 975, 1120], [8, 8]), {
      ...tin,
      cut: strips(1.2, 44),
    })
    cut(limb([970, 1180, 1050, 1100, 1064, 1074], [13, 9]), {
      ...tin,
      cut: strips(-0.7, 38),
    })
    cut([870, 1110, 990, 1110, 1000, 1236, 860, 1236], {
      ...tin,
      cut: strips(0, 35),
    })
    for (const way of [-1, 1]) {
      cut(limb([3180, 1190, 3180 + way * 36, 1030], [9, 9]), {
        colors: WOOD,
        light: 0.55,
        cut: strips(1.4, 48),
      })
      cut(
        [3180 - way * 12, 1180, 3180 + way * 16, 1184, 3180 - way * 34, 1330],
        { ...tin, cut: strips(Math.PI / 2, 52) },
      )
    }
    cut(limb([2910, 1012, 2910, 1290], [8, 8]), {
      colors: WOOD,
      light: 0.55,
      cut: strips(1.5, 60),
    })
    cut([2866, 1280, 2954, 1280, 2946, 1360, 2910, 1396, 2874, 1360], {
      ...tin,
      cut: strips(0, 30),
    })
    // The gardener's ladder, held fast
    for (const x of [1985, 2085]) {
      cut(limb([x, 1640, x - 90, 1010], [10, 10]), {
        colors: WOOD,
        light: 0.6,
        cut: strips(1.4, 90),
        lead: 4,
      })
    }
    for (let i = 0; i < 9; i += 1) {
      const y = 1590 - i * 66
      const x = 1985 - ((1640 - y) / 630) * 90
      cut(box(x - 4, y, 108, 14), { colors: WOOD, light: 0.6, lead: 4 })
    }
    // The rose itself
    STEMS.forEach((points, i) => {
      cut(limb(points, [30, 24, 17, 10]), {
        colors: STEM,
        light: 0.56,
        unlit: 0.62,
        cut: strips(Math.PI / 2 + (i % 2 ? 0.4 : -0.4), 62),
        lead: 6,
      })
      for (const at of [1, 2]) {
        leaves(cut, points[at * 2], points[at * 2 + 1], i + at * 2.4)
      }
    })
    // What holds the galleries
    const spots = [
      [8, 12, 24],
      [13, 12, 24],
      [18, 12, 24],
    ]
    for (const [at, top, floor] of spots) {
      for (const x of [at * 60, 3840 - at * 60]) {
        column(cut, x, top * 60 + 16, floor * 60)
      }
    }
    for (const x of [960, 1140, 2700, 2880]) column(cut, x, 240, 720)
    // Planks for whoever cuts the roses, on struts
    const wood = { colors: WOOD, light: 0.6, unlit: 0.7 }
    for (const [from, to, row, wall] of [
      [4, 9, 21, 0],
      [1, 6, 18, 0],
      [4, 9, 15, 0],
      [8, 14, 9, 0],
      [3, 10, 6, 0],
      [6, 12, 4, 0],
      [55, 60, 21, 64],
      [58, 63, 18, 64],
      [55, 60, 15, 64],
      [50, 56, 9, 64],
      [54, 61, 6, 64],
      [52, 58, 4, 64],
    ]) {
      const y = row * 60
      cut(box(from * 60, y + 16, (to - from) * 60, 14), {
        ...wood,
        cut: strips(0, 60),
      })
      const start = wall ? 3780 : 60
      const end = wall ? from * 60 + 40 : to * 60 - 40
      cut(
        limb(
          [start, y + Math.min(150, Math.abs(end - start) * 0.4), end, y + 30],
          [9, 9],
        ),
        {
          ...wood,
          cut: strips(0.4, 70),
        },
      )
    }
    // Steps down into the crypt, let into the bank on one side
    for (const [row, from, to] of [
      [26, 4, 7],
      [28, 1, 4],
      [31, 2, 6],
      [26, 57, 60],
      [28, 57, 63],
      [31, 58, 62],
    ]) {
      cut(box(from * 60, row * 60 + 16, (to - from) * 60, 26), {
        colors: LIGHT,
        light: 0.6,
        unlit: 0.7,
        cut: strips(0, 60),
      })
      if (row === 26) continue
      const wall = from < 32 ? 60 : 3780
      const end = from < 32 ? to * 60 - 40 : from * 60 + 40
      cut(limb([wall, row * 60 + 130, end, row * 60 + 42], [12, 9]), {
        colors: LIGHT,
        light: 0.6,
        unlit: 0.7,
        cut: strips(0.4, 60),
      })
    }
  },
  front(cut) {
    // Ivy over the edges of the banks
    for (const [x, y] of [
      [1200, 1440],
      [2640, 1440],
      [1130, 720],
      [2710, 720],
      [1220, 190],
      [2620, 190],
    ]) {
      for (const [dx, dy] of [
        [0, 10],
        [-26, 34],
        [14, 58],
        [-8, 92],
      ]) {
        cut(ellipse(x + dx, y + dy, 25, 18, 10), {
          colors: LEAF,
          light: 0.62,
          unlit: 0.7,
          cut: (px) => (px < x + dx ? 0 : 1),
          lead: 4,
        })
      }
    }
  },
}
