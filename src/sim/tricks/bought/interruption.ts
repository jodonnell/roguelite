import { daze } from "@/src/sim/pairs/pair"
import { cutShots } from "@/src/sim/stepShots"
import type { Run } from "@/src/sim/state"
import { isHeavy, middleOf, show } from "@/src/sim/tricks/around"
import { at, isByKnack, memoryOf, type Trick } from "./trick"

const REACHES = [0, 280, 340]
const STARS = 60
const HARDER = 1.5

/** The foe that has just been stopped in what it was about to do, by number. */
const memoryIn = memoryOf("interruption", () => ({
  stopped: null as number | null,
}))

const startle = (run: Run, x: number, y: number, reach: number) => {
  for (const foe of run.rooms[run.at].foes) {
    const far = Math.hypot(foe.x - x, middleOf(foe).y - y)
    if (far <= reach && !isHeavy(foe)) daze(foe, STARS)
  }
}

export const interruption: Trick = {
  blow(run, blow, level) {
    const isMet = isByKnack(blow) && blow.foe.mood === "windup"
    memoryIn(run).stopped = isMet ? blow.foe.id : null
    return isMet && level > 2 ? HARDER : 1
  },
  hit(run, { foe }, level) {
    const memory = memoryIn(run)
    if (memory.stopped !== foe.id) return
    memory.stopped = null
    const { x, y } = middleOf(foe)
    const reach = at(level, REACHES)
    show(run, "interruption", "stops", { x, y }, Math.max(foe.width, reach))
    // Even a heavy one loses its thread, if nothing else does that to it.
    if (!isHeavy(foe)) daze(foe, STARS)
    startle(run, x, y, reach)
    if (level < 3) return
    cutShots(run, {
      left: x - reach,
      right: x + reach,
      top: y - reach,
      bottom: y + reach,
    })
  },
}
