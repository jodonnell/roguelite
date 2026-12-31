import { spillCake } from "@/src/sim/loot"
import type { Find } from "./find"
import { hasJustWon, tell } from "./harm"

export const TABLE_COST = 8

export const tableForOne: Find = {
  name: "A Table for One",
  line: "It lays itself, and adds itself to the bill.",
  does: `Every room you win serves a honey cake, for ${TABLE_COST} gold. No gold, no cake.`,
  on: {
    foeFell(run, { x, y }) {
      if (!hasJustWon(run) || run.gold < TABLE_COST) return
      run.gold -= TABLE_COST
      tell(run, "tableForOne", { x, y }, 90)
      spillCake(run, x, y)
    },
  },
}
