import { bricks, fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import { scatter } from "../noise"
import type { Character } from "./character"
import { block } from "./holding"
import {
  at,
  beam,
  cells,
  glow,
  level,
  range,
  slab,
  UNDER_LIP,
  upright,
} from "./tools"

const OAK = ["#5a4630", "#645034", "#503e2e", "#6c583a"]
/** What one stands on is of paler wood. */
const SHELF = ["#a8825a", "#b48e64", "#9a7450", "#be986c"]
const LAMP = { x: 43, y: 24.6 }
const byLamp = glow(LAMP.x, LAMP.y, 13, 0.22, 0.58)
/** Bindings. None of them is red. */
const SPINES = [
  ["#3f6a72", "#48747a"],
  ["#6a5484", "#745e8c"],
  ["#4a6a4a", "#547452"],
  ["#8a6a3c", "#967444"],
  ["#40588a", "#4a6292"],
  ["#805468", "#8a5e70"],
]

/** One row of books that are as high as a man, or higher. */
const row = (cut: Cutter, top: number, foot: number) => {
  slab(cut, [8, top, 25, foot], { colors: ["#241c2c", "#2a2230"], light: 0.3 })
  let x = 8.1
  for (let book = 0; x < 24.2; book += 1) {
    const wide = Math.min(24.9 - x, 0.8 + scatter(book + top, 3) * 0.9)
    const high = (foot - top) * (0.7 + scatter(book, top) * 0.22)
    // Here and there one leans on the next.
    const lean = scatter(book * 5, top) > 0.8 ? 0.5 : 0
    const colors = SPINES[Math.floor(scatter(book + 1, top + 2) * 6)]
    cut(
      cells(
        x + lean,
        foot - high,
        x + wide + lean * 0.8,
        foot - high + lean * 0.3,
        x + wide,
        foot,
        x,
        foot,
      ),
      {
        colors,
        light: 0.4,
        unlit: 0.62,
        cut: (_, y) => {
          const part = (foot - y / 60) / high
          return part > 0.86 ? 0 : part > 0.8 ? 1 : part > 0.2 ? 2 : 3
        },
        inner: 3,
        lead: 5,
      },
    )
    x += wide + lean
  }
}

/** A few that were left lying, with their pages to the front. */
const pile = (
  cut: Cutter,
  left: number,
  right: number,
  top: number,
  seed: number,
  books = 3,
) =>
  range(0, books - 1).forEach((i) => {
    const from = top + i + (i ? 0 : UNDER_LIP)
    const colors = SPINES[(seed + i * 2) % 6]
    block(cut, [left, from, right - left, top + i + 1 - from], {
      colors,
      light: 0.86,
    })
    slab(cut, [left + 0.4, from + 0.2, right - 0.1, top + i + 0.8], {
      colors: ["#c8b898", "#d4c4a4", "#bcac90"],
      light: 0.72,
      unlit: 0.9,
      cut: level(11),
      inner: 1.8,
      lead: 3,
    })
  })

const MOSS = ["#62a044", "#70ac4c", "#54923e"]
const byChair = glow(LAMP.x + 4, LAMP.y + 2, 13, 0.34, 0.66)

/** Its chair is still warm. Its spectacles and its book are on the arms. */
const armchair = (cut: Cutter) => {
  const velvet = {
    colors: MOSS,
    light: byChair,
    unlit: 0.36,
    isSoft: true,
    lead: 7,
  }
  // The back, with wings to lean one's head on, pleated toward its buttons
  cut(
    cells(
      49.6,
      34,
      49.4,
      27,
      48.6,
      24.4,
      49.8,
      22.2,
      52,
      21.6,
      55,
      21.2,
      58,
      21.6,
      60.2,
      22.2,
      61.4,
      24.4,
      60.6,
      27,
      60.4,
      34,
    ),
    { ...velvet, colors: ["#488a3c", "#529444"], cut: fan(at(55), at(33), 20) },
  )
  cut(
    cells(51.2, 32, 51, 25, 52.2, 22.9, 55, 22.3, 57.8, 22.9, 59, 25, 58.8, 32),
    {
      ...velvet,
      cut: (x, y) =>
        Math.floor((x + y * 1.1) / 104) * 90 + Math.floor((x - y * 1.1) / 104),
      inner: 3.4,
    },
  )
  for (const [x, y] of [
    [53, 24.6],
    [55, 24.6],
    [57, 24.6],
    [54, 26.5],
    [56, 26.5],
    [53, 28.4],
    [55, 28.4],
    [57, 28.4],
  ]) {
    cut(ellipse(at(x), at(y), 8), {
      colors: ["#e0b060"],
      light: 0.6,
      shines: true,
      lead: 4,
    })
  }
  // A cloth for its head
  cut(
    cells(53, 22.2, 57, 22.2, 57.2, 24, 56, 24.6, 55, 24, 54, 24.6, 52.8, 24),
    {
      colors: ["#d8c8b0", "#e0d2bc"],
      light: byChair,
      unlit: 0.24,
      shines: true,
      cut: fan(at(55), at(20), 30),
      lead: 4.6,
    },
  )
  cut(cells(50.4, 34, 50.6, 30.9, 55, 30.2, 59.4, 30.9, 59.6, 34), {
    ...velvet,
    colors: ["#70ac4c", "#7cb656"],
    cut: (_, y) => (y > at(32.4) ? 1 : 0),
  })
  for (const x of [49, 61]) {
    cut(
      cells(x - 1.5, 34, x - 1.7, 29.4, x, 27.9, x + 1.7, 29.4, x + 1.5, 34),
      {
        ...velvet,
        cut: fan(at(x), at(29.6), 9, [at(0.7)]),
      },
    )
  }
  const wire = {
    colors: ["#e0b060"],
    light: 0.56,
    unlit: 0.3,
    shines: true,
    lead: 3,
  }
  for (const x of [48.1, 49.9]) {
    cut(ellipse(at(x), at(27.5), at(0.78), at(0.62)), wire)
    cut(ellipse(at(x), at(27.5), at(0.6), at(0.46)), {
      colors: ["#a8d4e0"],
      light: 0.7,
      unlit: 0.24,
      shines: true,
      lead: 3,
    })
  }
  beam(cut, [48.8, 27.4, 49.2, 27.4], 4, wire)
  // The book lies on its face, to keep the page.
  for (const side of [-1, 1]) {
    for (const [far, down, colors] of [
      [1.75, 0.5, ["#d8c8b0"]],
      [1.9, 0, ["#b0608c", "#bc6c94"]],
    ] as const) {
      const [mid, end] = [61 + side * far * 0.6, 61 + side * far]
      cut(
        cells(
          61,
          26.6 + down,
          mid,
          26.8 + down,
          end,
          27.9 + down,
          end,
          28.3 + down,
          61,
          27.3 + down,
        ),
        { colors, light: 0.56, shines: true, lead: 4 },
      )
    }
  }
}

/** The reading lamp is on, as if for a minute. */
const lamp = (cut: Cutter) => {
  const { x, y } = LAMP
  cut(cells(x - 1.8, 34, x - 0.8, 33.3, x + 0.8, 33.3, x + 1.8, 34), {
    colors: OAK,
    light: 0.5,
  })
  // Its light has no lead around it, and is weakest at the floor
  for (const [part, light] of [
    [1, 0.42],
    [0.6, 0.52],
  ]) {
    const wide = (row: number) => (2.4 + (row - y - 1) * 0.48) * part
    cut(
      cells(x - 2.4, y + 1, x - wide(34), 34, x + wide(34), 34, x + 2.4, y + 1),
      {
        colors: ["#6e6484", "#786c88", "#665e80"],
        light: glow(x, y, 10, 0.28, light),
        unlit: 0.62,
        cut: fan(at(x), at(y - 5), 34),
        lead: 0,
        inner: 1.4,
      },
    )
  }
  beam(cut, [x, 33.6, x, y + 0.6], 7, { colors: OAK, light: 0.5 })
  cut(cells(x - 1.2, y - 2, x + 1.2, y - 2, x + 2.7, y + 1, x - 2.7, y + 1), {
    colors: ["#ffbe5c", "#ffca70", "#f4ae4c"],
    light: 0.72,
    unlit: 0.62,
    shines: true,
    cut: fan(at(x), at(y - 6), 60),
    lead: 6,
  })
}

export const bookStairs: Character = {
  hues: {
    wall: ["#2a2c56", "#30325e", "#262a52", "#383660"],
    column: ["#4c4c80", "#565688"],
    niche: ["#3a3c6c", "#444674"],
    deep: ["#1e2042", "#242648"],
  },
  stone: ["#2c2a4c", "#343052", "#282848", "#3a3454"],
  window: null,
  windowsAt: [
    { x: 4, y: 20.8 },
    { x: 28, y: 7 },
    { x: 28.2, y: 20.8 },
    { x: 36, y: 27 },
  ],
  shine: { x: at(LAMP.x), y: at(LAMP.y) },
  sun: { x: at(27), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  boards: SHELF,
  hasRoses: false,
  back(cut) {
    slab(cut, [1, 0, 32, 34], {
      colors: ["#2e3060", "#363868", "#2a2c5a", "#3e3c68"],
      light: glow(25, 26, 20, 0.3, 0.44),
      unlit: 0.62,
      cut: strips(0, 180),
    })
    slab(cut, [32, 18, 63, 34], {
      colors: ["#34366a", "#3c3e70", "#303264", "#46426e"],
      light: byLamp,
      unlit: 0.62,
      cut: shards(130, 8),
    })
    // The bookcase
    slab(cut, [7.4, 5, 25.4, 34], {
      colors: OAK,
      light: 0.3,
      cut: upright(150),
    })
    slab(cut, [6.8, 4.6, 25.8, 5.1], {
      colors: OAK,
      light: 0.44,
      cut: upright(130),
    })
    for (const [top, foot] of [
      [5.4, 9],
      [9.7, 15],
      [15.7, 21],
      [21.7, 27],
      [27.7, 34],
    ])
      row(cut, top, foot)
    beam(cut, [25.1, 5, 25.1, 34], 15, { colors: OAK, cut: level(200) })
    // The shaft of its lift: two rails, and the beam that the wheels hang from
    for (const x of [1.4, 6.6]) {
      beam(cut, [x, 34, x, 4.8], 9, {
        colors: OAK,
        light: 0.5,
        cut: level(210),
      })
    }
    slab(cut, [1, 4.4, 7.4, 5.1], {
      colors: OAK,
      light: 0.5,
      cut: upright(110),
      lead: 6,
    })
    slab(cut, [1, 12.2, 3, 12.52], { colors: OAK, light: 0.5 })
    beam(cut, [2.7, 12.5, 1.3, 14], 7, { colors: OAK, light: 0.44 })
    armchair(cut)
    lamp(cut)
    // The carpet
    cut(ellipse(at(50), at(33.95), at(12), 16), {
      colors: ["#7a6a94", "#5c7a8c", "#86749c"],
      light: byLamp,
      cut: upright(58),
      lead: 4,
    })
    // Two posts hold its top shelf
    for (const x of [17.1, 22.7]) {
      beam(cut, [x, 4.4, x, 9], 9, { colors: OAK, light: 0.48 })
    }
  },
  front(cut) {
    // Its side has a hatch, where the lift comes by.
    // Over the lower one a shelf goes on, that one jumps up through.
    for (const [top, foot] of [
      [9, 16],
      [22, 31],
    ])
      block(cut, [7, top + UNDER_LIP, 1, foot - top - UNDER_LIP], {
        colors: SHELF,
        light: 0.56,
        cut: level(180),
      })
    pile(cut, 16, 23, 31, 2)
    pile(cut, 18, 21, 29, 5, 2)
    pile(cut, 10, 14, 24, 1)
    pile(cut, 18, 22, 18, 4)
    pile(cut, 9, 13, 12, 0)
    pile(cut, 17, 22, 6, 3)
    slab(cut, [32, 34.27, 63, 34.7], {
      colors: ["#4a4478", "#544c80"],
      light: 0.4,
      cut: bricks(120, 40),
    })
  },
}
