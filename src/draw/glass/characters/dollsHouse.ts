import { bricks, fan, strips } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, range, slab, upright } from "./tools"

const WHITE = ["#b8a4a8", "#c4b0b0", "#ac989e"]
const WOOD = ["#8a6458", "#966e60", "#7c5a50"]
const TILE = ["#7a5474", "#865e7e", "#6e4a68"]

/** The wallpaper of each floor, from the attic down. Nobody asked the dolls. */
const FLOORS = [
  // In two halves, as one that large would be as far away as a wall.
  { from: 0, to: 5, paper: ["#5a4a86", "#645490"] },
  { from: 5, to: 10, paper: ["#5a4a86", "#645490"] },
  { from: 10, to: 16, paper: ["#96566e", "#a46078"] },
  { from: 16, to: 22, paper: ["#3e6a90", "#48769c"] },
  { from: 22, to: 28, paper: ["#94743e", "#a28048"] },
  { from: 28, to: 34, paper: ["#3e7c6a", "#488876"] },
] as const

/** The same house again, as small as it was in there. */
const smaller = (cut: Cutter, x: number, y: number) => {
  slab(cut, [x - 2, y - 3, x + 2, y], {
    colors: ["#a07888", "#ac8492"],
    light: 0.52,
    cut: bricks(40, 18, 2),
  })
  cut(cells(x - 2.5, y - 3, x, y - 5.1, x + 2.5, y - 3), {
    colors: TILE,
    light: 0.52,
    cut: bricks(30, 20, 3),
  })
  for (const [u, v] of [
    [-1.2, -1.9],
    [1.2, -1.9],
    [-1.2, -0.5],
    [1.2, -0.5],
    [0, -3.5],
  ]) {
    slab(cut, [x + u - 0.35, y + v - 0.42, x + u + 0.35, y + v + 0.42], {
      colors: ["#e8c878"],
      light: 0.6,
      lead: 3,
    })
  }
  cut(arch(at(x), at(y), 46, 84), { colors: WOOD, light: 0.5, lead: 4 })
}

const lampOf = (cut: Cutter, x: number, y: number) => {
  beam(cut, [x, y, x, y + 1.3], 3, { colors: WOOD, lead: 3 })
  cut(
    cells(x - 0.3, y + 1.2, x + 0.3, y + 1.2, x + 0.9, y + 2, x - 0.9, y + 2),
    {
      colors: ["#d8b478", "#c8a46c"],
      light: 0.56,
      cut: fan(at(x), at(y), 12),
    },
  )
}
/** A bed with a roof of its own, on which there is more room than in it. */
const bed = (cut: Cutter, x: number, y: number) => {
  slab(cut, [x + 0.2, y - 2.6, x + 5.8, y - 0.9], {
    colors: ["#7c4862", "#88526c"],
    light: 0.42,
    cut: upright(44),
  })
  slab(cut, [x + 0.2, y - 1, x + 5.8, y - 0.3], {
    colors: ["#a89ab8", "#b4a6c2"],
    cut: upright(60),
  })
  for (const post of [x + 0.1, x + 5.6]) {
    slab(cut, [post, y - 2.9, post + 0.3, y], { colors: WOOD })
  }
  cut(ellipse(at(x + 1.1), at(y - 1.2), 42, 20, 16), { colors: WHITE })
}
/** What keeps dolls from falling off the stairs, and nobody else. */
const banister = (cut: Cutter, foot: number, y: number, way: -1 | 1) => {
  const up = (far: number, high: number) => [foot + way * far, y - far - high]
  for (const far of range(0.5, 5.5)) {
    beam(cut, [...up(far, 0), ...up(far, 1.2)], 4, { colors: WHITE, lead: 3 })
  }
  beam(cut, [...up(0.3, 1.25), ...up(5.9, 1.25)], 7, { colors: WOOD })
}
const dresser = (cut: Cutter, x: number, y: number) => {
  slab(cut, [x + 0.2, y - 2.8, x + 5.8, y], {
    colors: WOOD,
    light: 0.44,
    cut: upright(84),
  })
  for (const row of [0, 1]) {
    for (const column of range(0, 3)) {
      cut(
        ellipse(at(x + 0.95 + column * 1.37), at(y - 2.1 + row), 20, 22, 14),
        {
          colors: [WHITE[(row + column) % 3]],
          light: 0.56,
          lead: 3,
        },
      )
    }
  }
}
const hearth = (cut: Cutter, x: number, y: number) => {
  slab(cut, [x - 1.7, y - 3, x + 1.7, y], {
    colors: WHITE,
    light: 0.42,
    cut: bricks(60, 40, 4),
  })
  cut(arch(at(x), at(y), 110, 118), { colors: ["#30263c"], light: 0.3 })
  // The fire is painted on, and has never warmed anybody.
  cut(
    cells(x - 0.6, y, x - 0.3, y - 1, x, y - 0.5, x + 0.3, y - 1.2, x + 0.6, y),
    {
      colors: ["#d8a048"],
      light: 0.5,
      lead: 3,
    },
  )
}

export const dollsHouse: Character = {
  hues: {
    wall: ["#5c4a62", "#66526a", "#52425a"],
    column: ["#98828c", "#a48e94"],
    niche: ["#76626e", "#826c76"],
    deep: ["#382c40", "#403246"],
  },
  stone: ["#6a4c60", "#745468", "#5e4456", "#7c5c6e"],
  stoneCut: bricks(76, 30, 5),
  window: null,
  windowsAt: [
    { x: 16.5, y: 7.2 },
    { x: 23.4, y: 12.9 },
    { x: 7.4, y: 30.4 },
  ],
  shine: { x: at(16), y: at(8) },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  boards: ["#c8a090", "#d2ac9a", "#bc9484"],
  back(cut) {
    for (const { from, to, paper } of FLOORS) {
      slab(cut, [1, from, 31, to], {
        colors: paper,
        light: 0.5,
        unlit: 0.62,
        cut: strips(0, to % 4 ? 64 : 42),
        inner: 2,
      })
      if (to <= 10) continue
      slab(cut, [1, to - 0.9, 31, to], {
        colors: WHITE,
        light: 0.36,
        cut: upright(120),
      })
      for (const x of range(2.6, 30, 5.4)) {
        cut(ellipse(at(x), at(from + 1.7), 16, 20, 12), {
          colors: [paper[1]],
          light: 0.8,
          cut: fan(at(x), at(from + 1.7), 4),
          lead: 3,
        })
      }
    }
    for (const side of [-1, 1]) {
      const x = (far: number) => 16 + side * far
      beam(cut, [x(14.6), 7.2, x(4), 1.6], 12, { colors: WOOD })
    }
    smaller(cut, 26.5, 9.9)
    bed(cut, 14, 15.9)
    lampOf(cut, 11, 11)
    hearth(cut, 17, 21.9)
    lampOf(cut, 8, 17)
    dresser(cut, 16, 27.9)
    lampOf(cut, 12, 23)
    for (const y of [28, 16]) banister(cut, 9, y, -1)
    for (const y of [34, 22]) banister(cut, 23, y, 1)
    // The hinges at the front, which stands open for good
    for (const row of [12, 19, 25, 31]) {
      cut(ellipse(at(30.7), at(row), 14, 26, 12), {
        colors: ["#c09a5c"],
        lead: 4,
      })
    }
    // The front door, a size too small
    cut(arch(at(21), at(33.9), 150, 168), { colors: WHITE, light: 0.5 })
    cut(arch(at(21), at(33.9), 112, 144), {
      colors: ["#4c7a76", "#568680"],
      light: 0.46,
      cut: upright(38),
    })
    cut(ellipse(at(21.6), at(32.9), 6, 6, 10), { colors: ["#e0b860"], lead: 3 })
  },
}
