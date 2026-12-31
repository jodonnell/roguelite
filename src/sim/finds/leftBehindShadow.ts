import type { Find } from "./find"
import { foesNear, heroMiddle, hit, mightOf, putThing, tell } from "./harm"

export const SHADOW_REACH = 165
/** It thinks about it for so many steps, strikes, and fades. */
const SHADOW_WAITS = 30
const SHADOW_LASTS = 46
const BLOW = 1.2

export const leftBehindShadow: Find = {
  name: "The Left-Behind Shadow",
  line: "It was always a step slow. Now it makes the best of that.",
  does: "A dash leaves your shadow behind. It strikes all around a moment later. You can dash.",
  change(stats) {
    stats.dashes = Math.max(1, stats.dashes)
  },
  on: {
    dash(run) {
      putThing(run, {
        find: "leftBehindShadow",
        ...heroMiddle(run),
        reach: SHADOW_REACH,
        lasts: SHADOW_LASTS,
      })
    },
  },
  move(run, shadow) {
    if (shadow.age !== SHADOW_WAITS) return
    tell(run, "leftBehindShadow", shadow, SHADOW_REACH)
    for (const foe of foesNear(run, shadow, SHADOW_REACH)) {
      hit(run, foe, mightOf(run) * BLOW, shadow.x)
    }
  },
}
