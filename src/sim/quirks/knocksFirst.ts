import { isAtTrick } from "@/src/sim/champions/champion"
import { bearsLikeLord } from "@/src/sim/champions/bearing"
import type { Quirk } from "./quirk"

/** For so long foes wonder who it is. */
const WONDER_STEPS = 130

export const knocksFirst: Quirk = {
  name: "Always Knocks",
  blurb:
    "Enemies in a new room wait 2 seconds. They wonder who knocked. Bosses don't. 5% less damage.",
  change(stats) {
    stats.damage *= 0.95
  },
  react({ hero, events, rooms, at }) {
    if (!events.some(({ type }) => type === "room")) return
    const { foes } = rooms[at]
    events.push({ type: "politeKnock", x: hero.x, y: hero.y })
    for (const foe of foes) {
      // A boss knows very well who it is, and a champion finishes its trick.
      if (!bearsLikeLord(foe) && !isAtTrick(foe)) foe.stunSteps = WONDER_STEPS
    }
  },
}
