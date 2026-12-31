import type { Find } from "./find"
import {
  foesNear,
  heroMiddle,
  hit,
  mightOf,
  putThing,
  setTally,
  tallyOf,
  tell,
} from "./harm"

export const SHADOW_REACH = 165
/** It stands there for so many steps, strikes, and fades. */
export const SHADOW_WAITS = 44
const SHADOW_LASTS = 60
const BLOW = 1.4
export const leftBehindShadow: Find = {
  name: "The Left-Behind Shadow",
  line: "It was always a step slow. Now it makes the best of that.",
  does: "A dash leaves your shadow behind. Foes go for it instead of you, until it strikes all around.",
  theme: "helpers",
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
  step(run) {
    const shadow = run.finds.things.findLast(
      ({ find, age }) => find === "leftBehindShadow" && age < SHADOW_WAITS,
    )
    if (shadow) {
      run.lure = { x: shadow.x, y: shadow.y + run.hero.height / 2 }
      setTally(run, "leftBehindShadow", 1)
    } else if (tallyOf(run, "leftBehindShadow") > 0) {
      run.lure = null
      setTally(run, "leftBehindShadow", 0)
    }
  },
  move(run, shadow) {
    if (shadow.age !== SHADOW_WAITS) return
    tell(run, "leftBehindShadow", shadow, SHADOW_REACH)
    for (const foe of foesNear(run, shadow, SHADOW_REACH)) {
      hit(run, foe, mightOf(run) * BLOW, shadow.x)
    }
  },
}
