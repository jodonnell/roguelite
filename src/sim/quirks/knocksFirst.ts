import { isAtTrick } from "@/src/sim/champions/champion"
import { kindOf } from "@/src/sim/stepFoes"
import type { Quirk } from "./quirk"

/** For so long foes wonder who it is. */
const WONDER_STEPS = 130

export const knocksFirst: Quirk = {
  name: "Always Knocks",
  blurb: "Enemies in a new room stand still first. They wonder who knocked.",
  change(stats) {
    stats.damage *= 0.95
  },
  react({ hero, events, rooms, at }) {
    if (!events.some(({ type }) => type === "room")) return
    const { foes } = rooms[at]
    events.push({ type: "politeKnock", x: hero.x, y: hero.y })
    for (const foe of foes) {
      // A boss knows very well who it is, and a champion finishes its trick.
      if (!kindOf(foe.kind).isBoss && !isAtTrick(foe))
        foe.stunSteps = WONDER_STEPS
    }
  },
}
