import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Find, Thing } from "./find"
import {
  foesNear,
  hasFind,
  helpOf,
  hit,
  isRested,
  putThing,
  rest,
  tell,
} from "./harm"
import { floatUp } from "./moonInABucket"

const SEES = 800
const RESTS = 72
/** For so long he is seen to lift a chair. */
export const GHOST_LIFTS = 26
/** Where he is when nothing is to be done: behind the hero, over its head. */
const BEHIND = 105
const OVER = 150
/** How much of the way there he makes in a step. */
const KEEPS_UP = 0.09
const SPEED = 27
const FLIES_FOR = 90
const BLOW = 0.9

/** He is there for as long as the find is: a chair is meant for somebody. */
const isGhost = ({ find, foe }: Thing) => find === "movingGhost" && foe === null

const placeFor = ({ hero }: Run) => ({
  x: hero.x - hero.facing * BEHIND,
  y: hero.y - OVER,
})

const moveGhost = (run: Run, ghost: Thing) => {
  const to = placeFor(run)
  ghost.x += (to.x - ghost.x) * KEEPS_UP
  ghost.y += (to.y - ghost.y) * KEEPS_UP
  const [foe] = foesNear(run, ghost, SEES).filter((one) => one.safeSteps === 0)
  if (!foe) {
    ghost.since = null
    ghost.facing = run.hero.facing
    return
  }
  ghost.facing = foe.x < ghost.x ? -1 : 1
  if (ghost.since === null) {
    if (!isRested(run, "movingGhost")) return
    ghost.since = ghost.age
    tell(run, "movingGhost", ghost, 0)
    return
  }
  if (ghost.age - ghost.since < GHOST_LIFTS) return
  ghost.since = null
  rest(run, "movingGhost", RESTS - GHOST_LIFTS)
  const chair = { x: ghost.x + ghost.facing * 20, y: ghost.y - 60 }
  putThing(run, {
    find: "movingGhost",
    ...chair,
    foe: foe.id,
    lasts: FLIES_FOR,
  })
}

export const movingGhost: Find = {
  name: "A Ghost in the Removal Trade",
  line: "Nobody told him that the family has moved. Nor that he has.",
  does: "A ghost throws chairs at your enemies.",
  theme: "helpers",
  step(run) {
    if (run.finds.things.some(isGhost)) return
    putThing(run, { find: "movingGhost", ...placeFor(run), lasts: Infinity })
  },
  move(run, thing) {
    if (isGhost(thing)) {
      moveGhost(run, thing)
      return
    }
    const chair = thing
    const foe = foeWith(run, chair.foe) ?? foesNear(run, chair, SEES)[0]
    if (!foe) {
      chair.lasts = 0
      return
    }
    const x = foe.x - chair.x
    const y = foe.y - foe.height / 2 - chair.y
    const away = Math.hypot(x, y)
    const part = Math.min(1, SPEED / (away || 1))
    chair.facing = x < 0 ? -1 : 1
    chair.x += x * part
    chair.y += y * part
    if (away > SPEED) return
    chair.lasts = 0
    tell(run, "movingGhost", chair, 36)
    hit(run, foe, helpOf(run) * BLOW, chair.x - chair.facing)
    if (hasFind(run, "moonInABucket")) floatUp(run, foe)
  },
}
