import { ellipse } from "../shapes"
import type { Character } from "./character"
import { bookcase, books, ladder, OAK } from "./library"
import { at, beam, range, slab, UNDER_LIP } from "./tools"

/** The Shelf That Can't Stop: cases up to the vault, and what falls before them. */
export const longFall: Character = {
  hues: {
    wall: ["#263a4a", "#2c4252", "#233446", "#30465a"],
    column: ["#4c5a6c", "#566476"],
    niche: ["#304a58", "#385462"],
    deep: ["#1c2636", "#212c3e"],
  },
  stone: ["#3a3048", "#43364e", "#332a42", "#4b3c52"],
  isEven: true,
  sun: { x: at(32), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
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
