import { AHEAD } from "@/src/sim/furniture/bookAhead"
import { draw } from "@/src/sim/random"
import type { LowSecret } from "./low"
import { layOne } from "./one"

export const bookAhead: LowSecret = {
  sign: "A great book writes down all that one does. One line in gold tells of what hasn't happened.",
  answer: "Do before the book what the golden line says.",
  lay(site) {
    const piece = layOne(site, "bookAhead", {
      aside: 3,
      over: 6,
      fromTop: 9,
    })
    if (piece) piece.length = draw(site.keeper, AHEAD.length)
    return !!piece
  },
}
