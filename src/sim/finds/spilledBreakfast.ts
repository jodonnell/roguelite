import { smear } from "@/src/sim/heroes/knacks/bees/bee"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import type { Find } from "./find"
import { floorUnder, isRested, type Place, putThing, rest, tell } from "./harm"
import type { Run } from "@/src/sim/state"

/** To each side of its middle. */
const POOL_REACH = 130
const LASTS = 210
/** One foe called home from by five bees makes one pool of it, not five. */
const RESTS = 40
/** What is left of each step in it. */
const STICKS = 0.12
const DEEP = 24

const spill = (run: Run, { x, y }: Place) => {
  if (!isRested(run, "spilledBreakfast")) return
  // From a little above, as what lies on the floor may be a hair below it.
  const floor = floorUnder(run.rooms[run.at].grid, x, y - DEEP)
  if (floor === null) return
  rest(run, "spilledBreakfast", RESTS)
  const at = { x, y: floor }
  const pool = { reach: POOL_REACH, lasts: LASTS }
  putThing(run, { find: "spilledBreakfast", ...at, ...pool })
  tell(run, "spilledBreakfast", at, POOL_REACH)
}

export const spilledBreakfast: Find = {
  name: "Somebody's Spilled Breakfast",
  line: "The toast landed as toast does.",
  does: "Enemies you throw burst into sticky honey puddles.",
  more: "So does calling the bees off a boss.",
  theme: "helpers",
  hero: "beekeeper",
  on: {
    knack(run, { what, x, y }) {
      if (what === "crash" || what === "part") spill(run, { x, y })
    },
  },
  move(run, pool) {
    const { knack } = run.hero
    for (const foe of run.rooms[run.at].foes) {
      const isIn =
        Math.abs(foe.x - pool.x) < pool.reach + foe.width / 3 &&
        Math.abs(foe.y - pool.y) < DEEP
      if (!isIn) continue
      if (knack?.of === "beekeeper") smear(knack, run, foe)
      if (isHeavy(foe) || foe.dazedSteps > 0) continue
      foe.x = foe.wasX + (foe.x - foe.wasX) * STICKS
    }
  },
}
