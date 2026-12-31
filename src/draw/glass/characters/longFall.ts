import { bricks, fan, shards } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { bookcase, books, ladder, OAK } from "./library"
import { at, beam, cells, glow, range, slab, UNDER_LIP } from "./tools"

const SUN = { x: 32, y: 9.6 }
const bySun = glow(SUN.x, SUN.y, 13, 0.24, 0.56)

/** A row of books that topple one after the other, all the way across the sky. */
const window = (cut: Cutter) => {
  cut(arch(at(32), at(14.4), at(13), at(10.6)), {
    colors: OAK,
    light: 0.55,
    cut: fan(at(32), at(11), 22),
    lead: 7,
  })
  cut(arch(at(32), at(13.9), at(12), at(9.7)), {
    colors: ["#5f9fae", "#74b0b4", "#86bcb4", "#9cc8b4", "#6aa6b8"],
    light: glow(32, 10, 7, 0.6, 0.95),
    unlit: 0.4,
    shines: true,
    cut: fan(at(32), at(12), 14, [at(1.9), at(3.8), at(5.6)]),
    lead: 6,
  })
  cut(ellipse(at(32), at(12), at(1.8)), {
    colors: ["#ffdf94", "#ffd47c"],
    light: 1,
    unlit: 0.5,
    shines: true,
    cut: fan(at(32), at(12), 10, [at(0.8)]),
    lead: 5,
  })
  // From the one that stands to the one that lies
  range(0, 6).forEach((i) => {
    const turn = (Math.PI / 2) * (i / 6) ** 1.4
    const x = 27.3 + i * 1.42
    const [u, v] = [Math.sin(turn), -Math.cos(turn)]
    const corner = (along: number, aside: number) => [
      x + u * along - v * aside,
      13.3 + v * along + u * aside,
    ]
    const colors = [
      ["#7a56a0", "#8862ac"],
      ["#d09a3e", "#dca848"],
      ["#3f8a6c", "#4a9676"],
    ][i % 3]
    cut(
      cells(
        ...corner(0, -0.4),
        ...corner(2.6, -0.4),
        ...corner(2.6, 0.4),
        ...corner(0, 0.4),
      ),
      {
        colors,
        light: 0.85,
        unlit: 0.4,
        shines: true,
        cut: shards(70, i),
        lead: 5,
      },
    )
  })
  slab(cut, [25.4, 13.7, 38.6, 14.5], {
    colors: OAK,
    light: 0.5,
    cut: bricks(130, 60),
  })
}

/** The Shelf That Can't Stop: cases up to the vault, and what falls before them. */
export const longFall: Character = {
  hues: {
    wall: ["#263a4a", "#2c4252", "#233446", "#30465a"],
    column: ["#4c5a6c", "#566476"],
    niche: ["#304a58", "#385462"],
    deep: ["#1c2636", "#212c3e"],
  },
  stone: ["#3a3048", "#43364e", "#332a42", "#4b3c52"],
  window: null,
  shine: { x: at(SUN.x), y: at(SUN.y) },
  sun: { x: at(32), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 64, 16], {
      colors: ["#2b3d56", "#31465e", "#273650", "#374a5c"],
      light: bySun,
      unlit: 0.62,
      cut: bricks(150, 78, 3),
      inner: 2.4,
    })
    window(cut)
    // One stands on another, as there was no room left
    bookcase(cut, [14, 4, 18, 7], [], 3)
    bookcase(cut, [13, 7, 19, 16], [10, 13], 11)
    bookcase(cut, [9, 10, 13, 16], [13], 29)
    ladder(cut, [19.4, 6.6, 16])
    bookcase(cut, [29, 13, 34, 16], [], 41)
    bookcase(cut, [43, 13, 48, 16], [], 47)
    bookcase(cut, [48, 10, 55, 16], [13], 53)
    ladder(cut, [41.6, 11.6, 16])
    // The upper shelves go on where nobody has been for long.
    for (const [left, right, row, seed] of [
      [2.6, 7.6, 7.4, 61],
      [21.6, 24.6, 9.4, 67],
      [39.6, 46.4, 8.6, 71],
      [56.6, 61, 7.4, 79],
    ]) {
      books(cut, [left, row - 2, right, row], seed)
      slab(cut, [left - 0.3, row, right + 0.3, row + 0.3], { colors: OAK })
      for (const x of [left + 0.3, right - 0.3]) {
        beam(cut, [x, row + 0.3, x, row + 1], [8, 3], { colors: OAK })
      }
    }
  },
  front(cut) {
    // Whoever sorted them has numbered the floor.
    for (const x of range(8, 56, 4)) {
      cut(ellipse(at(x), at(16.62), 15), {
        colors: ["#8a7040", "#967a48"],
        light: 0.5,
        lead: 3.4,
      })
    }
    slab(cut, [6, 16 + UNDER_LIP, 58, 16.4], { colors: OAK, light: 0.4 })
  },
}
