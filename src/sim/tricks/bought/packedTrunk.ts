import { floorUnder } from "@/src/sim/finds/harm"
import { putBundle } from "@/src/sim/finds/offers"
import { CELL, cellAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { memoryOf, type Trick } from "./trick"

export const trunkOf = memoryOf("packedTrunk", () => ({
  /** Where it stands, once it does. */
  place: null as { x: number; y: number; room: number } | null,
}))

/** So many cells from the hero, the best one first. */
const ASIDE = [2.5, 2, 3, 1.5, 0]

/** A place on the same floor, with room for it. */
const placeBy = ({ hero, rooms, at }: Run) => {
  const { grid } = rooms[at]
  const row = Math.floor((hero.y - 1) / CELL)
  for (const cells of ASIDE) {
    for (const way of [hero.facing, -hero.facing]) {
      const x = hero.x + way * cells * CELL
      const isFree = cellAt(grid, Math.floor(x / CELL), row) === "empty"
      if (isFree && floorUnder(grid, x, hero.y - 1) === hero.y) return x
    }
  }
  return hero.x
}

export const packedTrunk: Trick = {
  begins(run, level) {
    // It is packed at home, and not once more on the way.
    if (run.past) return
    const x = placeBy(run)
    putBundle(run, x, run.hero.y - 1)
    const bundle = run.finds.bundles.at(-1)
    if (!bundle) return
    bundle.picks = level
    trunkOf(run).place = { x, y: bundle.y, room: run.at }
  },
}
