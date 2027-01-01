import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { block, body, ledge } from "./holding"
import { at, beam, board, cells } from "./joinery"

const LEATHER = ["#8e5a50", "#9a645a", "#824e4a", "#a46e60"]
const GILT = { colors: ["#a87e36", "#b68c40", "#967032"], light: 0.54 }
const PAPER = ["#8a7c74", "#94867a", "#80746e", "#9c8e80"]
const WOOD = { colors: ["#5e4256", "#68485a", "#543c52"] }
const FOLD = 32
const MOON = { x: at(52), y: at(3) }

/** The last page: a sky that somebody has colored in, not always inside of the lines. */
const endpaper = (cut: Cutter) => {
  cut(box(0, at(17), at(64), at(17.4)), {
    colors: ["#2e3468", "#343a72", "#2a3060", "#3a3c70"],
    light: (x, y) =>
      0.3 +
      0.14 * Math.exp(-((x - at(FOLD)) ** 2 / 9e5 + (y - at(27)) ** 2 / 2e5)),
    unlit: 0.62,
    cut: (x, y) =>
      // Rays from the fold, as that is where all of it comes up
      Math.floor((Math.atan2(at(35) - y, x - at(FOLD)) / Math.PI) * 26) * 7 +
      Math.floor(Math.hypot(x - at(FOLD), y - at(35)) / 330),
    inner: 2.6,
  })
  // Hills in pencil, one behind the other
  for (const [y, high, colors] of [
    [31.4, 3.2, ["#2f4a64", "#345068"]],
    [32.6, 2.4, ["#2c5458", "#325c5c"]],
  ] as const) {
    const ridge = Array.from({ length: 33 }, (_, i) => [
      i * 2,
      y - high * (0.5 + 0.5 * Math.sin(i * 0.9 + y * 3)) - 0.4,
    ]).flat()
    cut(cells([0, 34, ...ridge, 64, 34]), {
      colors,
      light: 0.36,
      unlit: 0.64,
      cut: strips(1.2, 130),
      lead: 5,
      isSoft: false,
    })
  }
  // Clouds of paper that hang by threads
  for (const [x, y, size] of [
    [13, 21.8, 1],
    [22.4, 20.8, 0.75],
    [57, 25.4, 0.9],
    [41.4, 24, 0.7],
  ]) {
    beam(cut, [x, 19, x, y], 0.05, { colors: ["#8a86a8"], light: 0.44 })
    cut(
      cells([
        x - 1.9 * size,
        y + 0.7 * size,
        x - 1.5 * size,
        y - 0.2 * size,
        x - 0.5 * size,
        y - 0.8 * size,
        x + 0.6 * size,
        y - 0.5 * size,
        x + 1.7 * size,
        y - 0.1 * size,
        x + 1.9 * size,
        y + 0.7 * size,
      ]),
      {
        colors: ["#7a84ac", "#868eb2"],
        light: 0.46,
        unlit: 0.62,
        cut: strips(0.4, 74),
        lead: 5,
        isSoft: true,
      },
    )
  }
}

/**
 * Where the book leans: a back like a tower, bound in leather, with
 * bands that are no gold, as nobody can stand on them.
 */
const spine = (cut: Cutter) => {
  body(cut, cells([32, 0, 36, 0, 36, 18, 32, 18]), {
    colors: LEATHER,
    light: 0.6,
    cut: shards(110, 5),
  })
  for (const y of [1.2, 5.2, 9.2, 13.2, 16.8]) {
    board(cut, [32, y, 4, 0.5], { colors: LEATHER, light: 0.34, unlit: 0.6 })
  }
  for (const y of [3.4, 11.4]) {
    cut(ellipse(at(34), at(y + 0.05), 66, 66, 24), {
      ...GILT,
      cut: fan(at(34), at(y), 8, [24]),
      lead: 5,
    })
  }
  cut(
    cells([
      33.2, 9, 32.9, 7.2, 33.6, 7.9, 34, 6.7, 34.4, 7.9, 35.1, 7.2, 34.8, 9,
    ]),
    {
      ...GILT,
      cut: strips(0, 40),
      lead: 5,
    },
  )
}

/** The night nursery, behind and over the book. */
const nursery = (cut: Cutter) => {
  cut(cells([36, 0, 64, 0, 64, 18.6, 36, 18.6]), {
    colors: ["#3a2e58", "#42345e", "#342a52"],
    light: 0.3,
    unlit: 0.64,
    cut: strips(0, 108),
    lead: 6,
  })
}

const PAPERS = [
  ["#4e6a8c", "#587494"],
  ["#7c4e6c", "#865876"],
  ["#4c7a70", "#568478"],
  ["#8a6a4a", "#947452"],
  ["#5c5492", "#665e9a"],
  ["#8a5058", "#945a60"],
]
const PLASTER = { colors: ["#a87c84", "#b2868a", "#9e747e"], light: 0.46 }
/** The floors of the house, and where the walls stand on each. */
const FLOORS = [
  { y: 17, walls: [42, 49, 56, 62.6] },
  { y: 14, walls: [42, 52, 62.6] },
  { y: 11, walls: [42, 48, 55, 62.6] },
] as const

const dollsBed = (cut: Cutter, x: number, y: number, color: string) => {
  board(cut, [x, y - 0.9, 3.4, 0.5], { colors: [color], light: 0.54 })
  board(cut, [x - 0.2, y - 1.6, 0.24, 1.6], { ...WOOD, light: 0.5 })
  board(cut, [x + 3.3, y - 1.2, 0.24, 1.2], { ...WOOD, light: 0.5 })
  cut(ellipse(at(x + 0.6), at(y - 1.05), 28, 14, 14), {
    colors: ["#c8bcb0"],
    light: 0.54,
    lead: 4,
  })
}

/** A round table with a cloth, laid for two who are never on time. */
const teaTable = (cut: Cutter, x: number, y: number) => {
  cut(cells([x - 1.3, y - 1.1, x + 1.3, y - 1.1, x + 1.6, y, x - 1.6, y]), {
    colors: ["#b8a8a4", "#c4b4ac"],
    light: 0.5,
    cut: strips(0, 44),
    lead: 5,
  })
  cut(ellipse(at(x), at(y - 1.35), 24, 18, 14), {
    colors: ["#5a86b0"],
    light: 0.56,
    lead: 4,
  })
}

/** The dolls' house. It is open at the front, and all of its floors are to be walked on. */
const house = (cut: Cutter) => {
  // The roof comes first, as the attic is before it.
  cut(cells([40.8, 8.2, 45.4, 1.6, 59.4, 1.6, 64, 8.2]), {
    colors: ["#5e2f48", "#683850", "#542a44"],
    light: 0.42,
    unlit: 0.66,
    cut: bricks(62, 44, 5),
    lead: 7,
  })
  cut(cells([44, 8, 47.4, 2.6, 57.4, 2.6, 61, 8]), {
    colors: ["#3c3666", "#443c6c"],
    light: 0.4,
    unlit: 0.64,
    cut: strips(0, 90),
    lead: 6,
  })
  board(cut, [57.8, -0.4, 1.6, 2.6], PLASTER)
  // A window in the attic, and a moon of its own in that
  cut(ellipse(MOON.x, MOON.y, 76, 76, 26), { ...WOOD, light: 0.5, lead: 6 })
  cut(ellipse(MOON.x, MOON.y, 62, 62, 26), {
    colors: ["#4a78c8", "#5684d0", "#3f6abc"],
    light: 0.82,
    unlit: 0.4,
    shines: true,
    cut: fan(MOON.x, MOON.y, 8, [24]),
    lead: 5,
  })
  let paper = 0
  for (const { y, walls } of FLOORS) {
    for (let i = 0; i + 1 < walls.length; i += 1) {
      const [from, to] = [walls[i], walls[i + 1]]
      cut(cells([from, y - 3, to, y - 3, to, y, from, y]), {
        colors: PAPERS[paper % PAPERS.length],
        light: 0.4,
        unlit: 0.62,
        cut: strips(0, 34),
        lead: 5,
        inner: 2,
      })
      paper += 1
      // A window where there is room for one
      if (to - from < 6.5) continue
      const x = (from + to) / 2
      cut(
        cells([
          x - 0.75,
          y - 2.5,
          x + 0.75,
          y - 2.5,
          x + 0.75,
          y - 1,
          x - 0.75,
          y - 1,
        ]),
        {
          colors: ["#e8b45c", "#f0c470"],
          light: 0.82,
          unlit: 0.5,
          shines: true,
          cut: (px, py) => (px < at(x) ? 0 : 1) + (py < at(y - 1.75) ? 0 : 2),
          lead: 6,
        },
      )
    }
    for (const x of walls) board(cut, [x - 0.15, y - 3, 0.3, 3], PLASTER)
  }
  dollsBed(cut, 57.6, 11, "#7a4a6a")
  dollsBed(cut, 43.6, 14, "#4a6a8a")
  teaTable(cut, 45.4, 17)
  teaTable(cut, 58.4, 14)
  // A stair, for dolls: nobody else would call it one.
  for (let i = 0; i < 6; i += 1) {
    board(cut, [49.6 + i * 0.5, 16.5 - i * 0.5, 0.56, 0.5 + i * 0.5], {
      ...WOOD,
      light: 0.46,
    })
  }
  board(cut, [49, 4, 6, 1], { colors: ["#4a6a7c", "#547486"], light: 0.46 })
}

/** What the house stands on, and how one gets up there from the book. */
const table = (cut: Cutter) => {
  board(cut, [39.6, 17.42, 24, 0.7], { ...WOOD, light: 0.46 })
  for (const x of [41, 61.2]) {
    cut(
      cells([
        x,
        18.1,
        x + 1,
        18.1,
        x + 0.85,
        24,
        x + 1.1,
        24.6,
        x + 0.8,
        33,
        x + 0.2,
        33,
        x - 0.1,
        24.6,
        x + 0.15,
        24,
      ]),
      {
        colors: WOOD.colors,
        light: 0.38,
        unlit: 0.7,
        cut: strips(Math.PI / 2, 120),
        lead: 6,
      },
    )
  }
  // A drawer that is open, and a basket under it
  board(cut, [56, 18.12, 6, 0.9], { ...WOOD, light: 0.4 })
  for (const x of [50.6, 57.4]) beam(cut, [x, 18.1, x, 22], 0.1, WOOD)
  cut(cells([50, 22, 58, 22, 57.4, 23.5, 50.6, 23.5]), {
    colors: ["#8a6a48", "#94744e", "#7e6042"],
    light: 0.46,
    unlit: 0.7,
    cut: bricks(46, 26, 3),
    lead: 6,
  })
  // A bookmark, and a ribbon that got caught on the corner of the table
  for (const [x, top, long, color] of [
    [32.2, 18, 5, "#7c3e5a"],
    [34.6, 18, 5, "#3e6a7c"],
    [36.4, 17.6, 2.4, "#7c6a3e"],
    [39.2, 17.6, 2.4, "#7c3e5a"],
  ] as const) {
    board(cut, [x, top, 0.42, long], { colors: [color], light: 0.46 })
  }
  for (const x of [31.6, 33, 34.4]) {
    cut(cells([x, 23.4, x + 0.9, 23.4, x + 0.45, 24.4]), {
      colors: ["#7c3e5a", "#7c6a3e"],
      light: 0.5,
      lead: 4,
    })
  }
}

const FLOORBOARD = ["#c89a98", "#d4a6a2", "#ba8c8c"]
const TIMBER = ["#a87a80", "#b4868a", "#9c6e76"]
/** All that one can stand on, from one column to another at a row. */
const HOLDING = [
  [40, 63, 17, FLOORBOARD],
  [42, 63, 14, FLOORBOARD],
  [42, 63, 11, FLOORBOARD],
  [42, 63, 8, FLOORBOARD],
  [45, 60, 5, TIMBER],
  [49, 55, 4, ["#6a98ac", "#78a4b6"]],
  [56, 62, 19, TIMBER],
  [50, 58, 22, ["#c09a68", "#cca674"]],
  [36, 40, 20, ["#b89c5c", "#c4a868"]],
  [31, 36, 23, ["#a8608a", "#b46c94"]],
] as const

export const greatSpine: Character = {
  hues: {
    wall: ["#2e3468", "#343a72"],
    column: ["#54508a"],
    niche: ["#3a4080"],
    deep: ["#1e2048", "#22244e"],
  },
  stone: PAPER,
  stoneCut: bricks(420, 15, 4),
  window: null,
  shine: { x: at(52), y: at(9) },
  sun: { x: at(52), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    endpaper(cut)
    nursery(cut)
    table(cut)
    house(cut)
  },
  holds(cut) {
    for (const [from, to, y, colors] of HOLDING)
      ledge(cut, [from, to, y], { colors })
  },
  front(cut) {
    spine(cut)
    // Its cover, seen from the edge, under and over all of the pages
    block(cut, [0, 18, 32, 0.95], { colors: LEATHER, light: 0.56 })
    board(cut, [8, 18.95, 24, 0.24], GILT)
    // Where the two pages meet, the thread shows that holds the book.
    cut(cells([31.4, 34, 32.6, 34, 32.2, 36, 31.8, 36]), {
      colors: ["#3a2c40"],
      light: 0.26,
      lead: 5,
    })
    for (const y of [34.4, 35.2]) {
      beam(cut, [31.5, y, 32.5, y + 0.2], 0.12, { ...GILT, light: 0.5 })
    }
  },
}
