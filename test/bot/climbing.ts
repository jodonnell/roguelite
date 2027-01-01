import {
  inPeace,
  DRAWERS,
  ledgesOn,
  LOCKS,
  lockBox,
  tallOf,
} from "@/src/sim/foes/tallboyarBody"
import type { Run } from "@/src/sim/state"
import { type Ways, waysThrough } from "./ways"

/*
 * How a bot climbs the Tallboyar. It knows him by his drawers as they are in each storey,
 * with the bridge if that is out, and waits for one that he has shut. To look for ways
 * anew each time that one of them moves would take for ever.
 */

/** From the middle of a hero to where its blow ends, for sure. */
const SHORT = 30

const lordIn = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "tallboyar")

/** Where to stand to strike a lock that is open there, or null if this isn't him. */
export const climbIn = (
  run: Run,
): Readonly<{ ways: Ways; goals: Map<number, number> }> | null => {
  const lord = lordIn(run)
  if (!lord) return null
  const tall = inPeace(tallOf(lord))
  const { template } = run.castle.rooms[run.at]
  const ways = waysThrough(template, run.ringer.hero, ledgesOn(tall), true)
  const goals = new Map<number, number>()
  LOCKS.forEach(({ storey, by }, i) => {
    if (storey !== tall.storey || tall.left[i] <= 0) return
    const { left, right } = lockBox(tall, i)
    const drawer = DRAWERS[by]
    ways.spots.forEach(({ x, y }, spot) => {
      if (Math.abs(y - drawer.y) > 2 || x < drawer.left || x > drawer.right)
        return
      const aside = Math.max(left - x, x - right, 0)
      if (aside < run.stats.reach - SHORT) goals.set(spot, aside / 20)
    })
  })
  return { ways, goals }
}
