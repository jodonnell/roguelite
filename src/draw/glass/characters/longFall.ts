import { ellipse } from "../shapes"
import type { Character } from "./character"
import { bookcase, greatLadder, OAK } from "./library"
import { at, range, slab, UNDER_LIP } from "./tools"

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
    bookcase(cut, [8, 10, 21, 16], [13], 11)
    greatLadder(cut, [14, 0, 18, 16])
    bookcase(cut, [29, 13, 34, 16], [], 41)
    bookcase(cut, [43, 10, 57, 16], [13], 53)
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
