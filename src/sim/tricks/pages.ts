import type { Run } from "@/src/sim/state"
import { cutShots } from "@/src/sim/stepShots"
import { foesAround, isHeavy, middleOf, show, wayFrom } from "./around"

const PAGES_REACH = 300
const PAGES_SPEED = 15
const PAGES_UP = 7
const PAGES_STUN = 22

/** Whether a found spell can be cast now for nothing. */
export const isGiven = ({ hero, stats }: Pick<Run, "hero" | "stats">) =>
  stats.givesCast && !hero.hasCast

/** Loose pages blow away all who are near, and what they throw. */
export const blowPages = (run: Run) => {
  if (!run.stats.loosePages) return
  const at = middleOf(run.hero)
  show(run, "dogEar", "pages", at, PAGES_REACH)
  for (const foe of foesAround(run, PAGES_REACH)) {
    if (isHeavy(foe)) continue
    foe.vx = wayFrom(run, foe) * PAGES_SPEED
    foe.vy = -PAGES_UP
    foe.stunSteps = Math.max(foe.stunSteps, PAGES_STUN)
  }
  cutShots(run, {
    left: at.x - PAGES_REACH,
    right: at.x + PAGES_REACH,
    top: at.y - PAGES_REACH,
    bottom: at.y + PAGES_REACH,
  })
}
