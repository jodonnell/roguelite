import { daze } from "@/src/sim/pairs/pair"
import type { Run } from "@/src/sim/state"
import { isHeavy, show } from "./around"

const HEAVES_UP = 19
const HEAVED_STEPS = 50

/** Throws all that a landing has hit up into the air, where it sees stars. */
export const heave = (run: Run) => {
  const { hero, stats, rooms, at } = run
  if (!stats.heaves) return
  show(run, "heavyHeels", "heave", hero, stats.slamReach)
  for (const foe of rooms[at].foes) {
    if (!hero.struck.includes(foe.id) || isHeavy(foe)) continue
    foe.vx = 0
    foe.vy = -HEAVES_UP
    daze(foe, HEAVED_STEPS)
  }
}
