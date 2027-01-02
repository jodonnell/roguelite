import { floorUnder } from "@/src/sim/finds/harm"
import type { Realm } from "./realm"
import { castShadow } from "./shadow"

/** A loose stone darkens the floor under it. */
export const buttress = (): Realm => ({
  draw(_, { run, grid, paint }) {
    for (const { look, x, y, width } of run.shots) {
      if (look !== "masonry") continue
      const floor = floorUnder(grid, x, y)
      if (floor === null) continue
      castShadow(paint, { x, width: width * 1.2 }, floor, floor - y)
    }
  },
})
