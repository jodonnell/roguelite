import { kindOf } from "@/src/sim/stepFoes"
import type { Quirk } from "./quirk"

/** For so long foes wonder who it is. */
const WONDER_STEPS = 130

export const knocksFirst: Quirk = {
  name: "Always Knocks",
  blurb: "Knocks at every door. Foes stop and wonder who it is.",
  change(stats) {
    stats.damage *= 0.95
  },
  react({ hero, events, rooms, at }) {
    if (!events.some(({ type }) => type === "room")) return
    const { foes } = rooms[at]
    events.push({ type: "knock", x: hero.x, y: hero.y })
    for (const foe of foes) {
      // A boss knows very well who it is.
      if (!kindOf(foe.kind).isBoss) foe.stunSteps = WONDER_STEPS
    }
  },
}
