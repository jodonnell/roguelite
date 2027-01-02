import type { Character } from "./character"
import { bookcase, OAK, pile } from "./library"
import { beam } from "./tools"

/** Mind the Pages: a tower of cases, each put on the last, with all that is too heavy to be borrowed. */
export const pageClimb: Character = {
  hues: {
    wall: ["#3a2f4e", "#443658", "#342b48", "#4a3c5c"],
    column: ["#5c4c68", "#66566e"],
    niche: ["#44385a", "#4e4064"],
    deep: ["#241d36", "#2a223e"],
  },
  stone: ["#33324c", "#3a3a56", "#2c2c44", "#42405c"],
  window: null,
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    for (const [left, top, right, seed] of [
      [1, 28, 20, 31],
      [11, 22, 31, 43],
      [4, 16, 21, 51],
      [12, 10, 28, 9],
    ])
      bookcase(cut, [left, top, right, top + 6], [], seed)
    // What did not fit into any is the way from one up to the next.
    for (const [left, top, right, seed] of [
      [23, 31, 29, 3],
      [3, 25, 8, 5],
      [22, 19, 27, 1],
      [5, 13, 10, 4],
    ])
      pile(cut, [left, top, right, top + 3], seed)
    pile(cut, [22, 7, 28, 10], 2)
    for (const x of [14.4, 17.6]) beam(cut, [x, 0, x, 4.2], 6, { colors: OAK })
  },
}
