import { draw } from "@/src/sim/random"
import type { LowSecret } from "./low"
import { layOne } from "./one"

/** How they may stand at first. Two blows are enough for some, and three for others. */
const MIXED = [
  [2, 0, 3, 1],
  [1, 3, 0, 2],
  [2, 3, 1, 0],
  [3, 1, 0, 2],
] as const

export const catBooks: LowSecret = {
  sign: "Four books have a cat painted across their backs, and stand in the wrong order.",
  answer:
    "Strike a book, and it goes to the end of the row. Put the cat together.",
  lay(site) {
    const piece = layOne(site, "catBooks", { aside: 2, over: 4 })
    if (piece) piece.met = [...MIXED[draw(site.keeper, MIXED.length)]]
    return !!piece
  },
}
