import { bricks, fan } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { bookcase, books, ladder, OAK, pile } from "./library"
import { at, beam, cells, glow, range, slab, upright } from "./tools"

const ROSE = { x: 15.5, y: 12.6 }
const byRose = glow(ROSE.x, ROSE.y, 12, 0.24, 0.58)

/** An open book as a window, with a sun between its pages for a bookmark. */
const window = (cut: Cutter) => {
  const { x, y } = ROSE
  cut(ellipse(at(x), at(y), at(4.7)), {
    colors: OAK,
    light: 0.54,
    cut: fan(at(x), at(y), 20),
    lead: 7,
  })
  cut(ellipse(at(x), at(y), at(4.2)), {
    colors: ["#7a5aa8", "#8a68b4", "#6c5aac", "#9a74b4"],
    light: glow(x, y, 4.4, 0.62, 0.95),
    unlit: 0.4,
    shines: true,
    cut: fan(at(x), at(y), 12, [at(1.4), at(2.9)]),
    lead: 5,
  })
  cut(ellipse(at(x), at(y - 1), at(1.3)), {
    colors: ["#ffd98a", "#ffcb6c"],
    light: 1,
    unlit: 0.5,
    shines: true,
    cut: fan(at(x), at(y - 1), 8),
    lead: 5,
  })
  for (const side of [-1, 1]) {
    const page = (...points: number[]) =>
      cells(...points.map((v, i) => (i % 2 ? y + v : x + side * v)))
    cut(page(0, 0.4, 1.4, -0.2, 3, 0.2, 3, 2, 1.5, 1.6, 0, 2.3), {
      colors: ["#f6e6c0", "#ffefcc", "#eedcb4"],
      light: 0.9,
      unlit: 0.45,
      shines: true,
      cut: (_, py) => Math.floor(py / 26),
      lead: 5,
    })
  }
}

/** Mind the Pages: a tower of all that is too heavy to be borrowed. */
export const pageClimb: Character = {
  hues: {
    wall: ["#3a2f4e", "#443658", "#342b48", "#4a3c5c"],
    column: ["#5c4c68", "#66566e"],
    niche: ["#44385a", "#4e4064"],
    deep: ["#241d36", "#2a223e"],
  },
  stone: ["#33324c", "#3a3a56", "#2c2c44", "#42405c"],
  window: null,
  shine: { x: at(ROSE.x), y: at(ROSE.y) },
  sun: { x: at(20), y: -500 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 32, 34], {
      colors: ["#3d3152", "#47385a", "#372d4e", "#4f3f5e"],
      light: byRose,
      unlit: 0.62,
      cut: bricks(128, 66, 7),
      inner: 2.4,
    })
    window(cut)
    // Shelves around the shaft, too high for anybody
    for (const [left, right, row, seed] of [
      [9, 14, 27.4, 5],
      [18, 24, 21.6, 9],
      [18.6, 24, 32.9, 17],
      [2, 6, 33.9, 21],
    ])
      books(cut, [left, row - 2.2, right, row], seed)
    // Each step is a pile on a case, or a case with somebody's books on it.
    bookcase(cut, [16, 31, 23, 34], [], 31)
    bookcase(cut, [5, 28, 13, 34], [31], 37)
    pile(cut, [16, 25, 25, 27], 3)
    bookcase(cut, [16.6, 27, 24.6, 30], [], 43)
    for (const x of [17, 24.2]) beam(cut, [x, 30, x, 34], 9, { colors: OAK })
    pile(cut, [5, 22, 13, 24], 5)
    bookcase(cut, [5, 24, 9, 28], [], 51)
    pile(cut, [7, 19, 14, 20.2], 1)
    for (const x of [8, 13]) beam(cut, [x, 20.2, x, 22], 11, { colors: OAK })
    for (const [left, right, row, seed] of [
      [16, 24, 16, 4],
      [16, 24, 10, 2],
      [7, 13, 13, 0],
      [8, 13, 7, 1],
      [17, 23, 7, 3],
    ]) {
      pile(cut, [left, row, right, row + 0.9], seed)
      const wall = left > 12 ? right : left
      const way = left > 12 ? -1 : 1
      // A bracket from the wall, as nobody has built a case for these.
      cut(
        cells(wall, row + 0.9, wall + way * 4.4, row + 0.9, wall, row + 2.4),
        { colors: OAK, light: 0.5, unlit: 0.7, cut: upright(70), lead: 5 },
      )
    }
    pile(cut, [14, 4, 18, 4.8], 2)
    for (const x of [14.4, 17.6]) beam(cut, [x, 0, x, 4.2], 6, { colors: OAK })
    ladder(cut, [14.2, 28.6, 34])
  },
  front(cut) {
    // Ribbons that somebody has laid in to know where they were
    range(0, 4).forEach((i) => {
      const [x, y] = [
        [12.2, 22.9],
        [17, 25.3],
        [21.8, 16.3],
        [8.6, 13.3],
        [17.8, 10.3],
      ][i]
      cut(
        cells(
          x,
          y,
          x + 0.4,
          y,
          x + 0.5,
          y + 1.6,
          x + 0.2,
          y + 1.3,
          x - 0.1,
          y + 1.6,
        ),
        {
          colors: [["#d8a23c", "#4a9a8a", "#8a68b4"][i % 3]],
          light: 0.6,
          unlit: 0.62,
          lead: 3.4,
        },
      )
    })
  },
}
