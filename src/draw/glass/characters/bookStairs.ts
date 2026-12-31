import { bricks, fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import { scatter } from "../noise"
import type { Character } from "./character"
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
    slab(cut, [left, from, right, top + i + 1], { colors, light: 0.5 })
    slab(cut, [left + 0.3, from + 0.16, right, top + i + 0.84], {
      colors: ["#b8a888", "#c4b494", "#ac9c80"],
      light: 0.5,
      cut: level(11),
      inner: 1.8,
      lead: 3,
    })
  })

/** Its chair is still warm. The blanket is on the floor. */
const armchair = (cut: Cutter) => {
  const velvet = {
    colors: ["#3c5a80", "#446488", "#365278"],
    light: byLamp,
    unlit: 0.62,
    lead: 6,
  }
  cut(
    cells(50, 34, 49.6, 25, 51, 22.2, 55, 21.4, 59.4, 22.4, 60.6, 26, 60, 34),
    {
      ...velvet,
      isSoft: true,
      cut: shards(150, 5),
    },
  )
  cut(cells(47.4, 34, 47, 29.4, 48.4, 28, 50.6, 28.8, 51, 34), {
    ...velvet,
    colors: ["#48688e", "#507094"],
    isSoft: true,
    cut: fan(at(48.8), at(29.6), 9, [at(0.7)]),
  })
  cut(cells(50.6, 34, 50.8, 30.6, 55, 30, 59, 30.6, 59, 34), {
    ...velvet,
    colors: ["#4c6c92", "#446488"],
    cut: upright(130),
  })
  cut(cells(58.6, 34, 58.4, 28.8, 60, 27.8, 61.8, 29, 62, 34), {
    ...velvet,
    colors: ["#48688e", "#507094"],
    isSoft: true,
    cut: fan(at(60.2), at(29.4), 9, [at(0.7)]),
  })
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
        colors: ["#7e6c5c", "#8a7660", "#726258"],
        light: glow(x, y, 10, 0.28, light),
        unlit: 0.62,
        cut: shards(170, 9),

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
  shine: { x: at(LAMP.x), y: at(LAMP.y) },
  sun: { x: at(27), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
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
    for (const y of [9, 15, 21, 27]) {
      slab(cut, [7.6, y + 0.2, 25.2, y + 0.7], {
        colors: OAK,
        light: 0.5,
        cut: upright(170),
      })
    }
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
  },
  front(cut) {
    // Its side has a hatch, where the lift comes by.
    for (const [top, foot] of [
      [9, 18],
      [21, 31],
    ])
      slab(cut, [7, top + UNDER_LIP, 8, foot], {
        colors: OAK,
        light: 0.5,
        cut: level(180),
        lead: 6,
      })
    pile(cut, 16, 23, 31, 2)
    pile(cut, 18, 21, 29, 5, 2)
    pile(cut, 10, 14, 24, 1)
    pile(cut, 18, 22, 18, 4)
    pile(cut, 9, 13, 12, 0)
    pile(cut, 17, 22, 6, 3)
    slab(cut, [16.6, 4.2, 23.4, 4.6], {
      colors: OAK,
      light: 0.48,
      cut: upright(90),
    })
    // The molding of the bookcase goes on over the pile, and holds its top shelf.
    for (const x of [16.9, 22.9]) {
      beam(cut, [x, 4.4, x, 9], 7, { colors: OAK, light: 0.48 })
    }
    slab(cut, [32, 34.27, 63, 34.7], {
      colors: ["#4a4478", "#544c80"],
      light: 0.4,
      cut: bricks(120, 40),
    })
  },
}
