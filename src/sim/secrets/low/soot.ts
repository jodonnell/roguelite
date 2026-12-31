import { draw } from "@/src/sim/random"
import type { LowSecret } from "./low"
import { layOne } from "./one"

export const soot: LowSecret = {
  sign: "A wall is black with soot, but for the shape of somebody. A candle on the floor throws shadows there.",
  answer: "Stand still where your own shadow fills the shape.",
  lay(site) {
    const piece = layOne(site, "sootShape", { aside: 5, over: 5 })
    if (piece) piece.vx = draw(site.keeper, 2) ? 1 : -1
    return !!piece
  },
}
