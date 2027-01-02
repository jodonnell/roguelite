import { floorUnder } from "@/src/sim/finds/harm"
import { TRICK } from "@/src/sim/champions/champion"
import { placeOf } from "../../between"
import type { Realm } from "./realm"

/** What oil shines in: all colors but red. */
const SHEEN = ["#5ae0ff", "#c08aff", "#8affc0", "#ffb0f0"]

/** The track of oil that it skates on. */
export const slipsmith = (): Realm => ({
  draw([foe], { paint, grid, alpha }) {
    if (!foe || foe.attack !== TRICK || foe.mood !== "strike") return
    const { x, y } = placeOf(foe, alpha)
    SHEEN.forEach((color, i) => {
      const from = x - foe.facing * (30 + foe.moodSteps * 5 + i * 22)
      const wide = Math.abs(x - from)
      const floor = (floorUnder(grid, x, foe.y - 70) ?? y) - 5 - i * 2.5
      paint
        .roundRect(Math.min(x, from), floor, wide, 5, 2.5)
        .fill({ color, alpha: 0.75 })
    })
  },
})
