import { CELL } from "@/src/sim/grid"
import type { Find } from "./find"
import { floorUnder, setTally, tallyOf } from "./harm"

/** So high he hovers: what runs along the ground is still met by the stone. */
const HOVERS = 1.4 * CELL
/** For so many steps the wind carries him. Then he sinks, until he has let go. */
export const WIND_STEPS = 170
const CLIMBS = 6.5
const SINKS = 3
/** How soon he follows the wind. */
const FOLLOWS = 0.4

/** The sails of the mill are on his back, and the turning stone drives them. */
export const runawaySails: Find = {
  name: "Runaway Sails",
  line: "The mill has given notice. It left these behind.",
  does: "Your turning stone lifts you into the air.",
  more: "Hold up to climb, and down to land.",
  theme: "thorns",
  hero: "miller",
  step(run) {
    const { hero, freeze } = run
    const turning = hero.knack?.of === "miller" ? hero.knack.turning : null
    if (!turning) {
      setTally(run, "runawaySails", 0)
      return
    }
    if (turning.isLetGo || freeze > 0) return
    const gone = tallyOf(run, "runawaySails")
    setTally(run, "runawaySails", gone + 1)
    if (hero.held.down) return
    const isCalm = gone >= WIND_STEPS
    if (isCalm) {
      hero.vy = Math.min(hero.vy, SINKS)
      return
    }
    const floor = floorUnder(run.rooms[run.at].grid, hero.x, hero.y - 1)
    // Over what has no floor he stays as high as he is.
    const above = floor === null ? HOVERS : floor - hero.y
    const to = hero.held.up
      ? -CLIMBS
      : Math.max(-CLIMBS, Math.min(SINKS, (above - HOVERS) * 0.2))
    hero.vy += (to - hero.vy) * FOLLOWS
    // The turning stone runs on air as it does on the floor.
    if (hero.vy < 0) hero.isGrounded = false
  },
}
