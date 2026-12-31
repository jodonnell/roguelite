import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Find } from "./find"
import { foeOf, foesNear, hit, mightOf, putThing, tell } from "./harm"

/** Whoever is as heavy as this stays where it is. */
const HEAVY = 5
const UP_SPEED = 15
/** What the moon takes from its weight in each step. */
const LIFTS = 0.75
/** It can't have come down again before this. */
const LEAST_STEPS = 6
const MOST_STEPS = 150
/** So long it can be hit up there again and again, and stays up. */
const JUGGLED = 80
/** Once it is down, it keeps its feet on the floor for so long. */
const STAYS_DOWN = 120
/** It is dazed anew in each step up there, and for no longer than that. */
const AMAZED = 2
const REACH = 130
const THUMP = 1.1

/** Has a foe float up, if it can. */
export const floatUp = (run: Run, foe: Foe) => {
  const { weight, flies } = kindOf(foe.kind)
  if (flies || weight >= HEAVY || foe.reign || foe.health <= 0) return
  const moon = run.finds.things.find(
    (one) => one.find === "moonInABucket" && one.foe === foe.id,
  )
  if (moon && (moon.since !== null || moon.age > JUGGLED)) return
  foe.vy = -UP_SPEED
  if (moon) return
  putThing(run, {
    find: "moonInABucket",
    x: foe.x,
    y: foe.y - foe.height / 2,
    foe: foe.id,
    reach: REACH,
    lasts: Infinity,
  })
}

export const moonInABucket: Find = {
  name: "A Moon in a Bucket",
  line: "It was in the well. The well is much too heavy now.",
  does: "Whoever you hit floats up, and can do nothing there. Then it comes down hard, also on those beneath. Not the heavy ones.",
  about: "blows",
  on: {
    foeHit(run, { foe: id }, isOwn) {
      const foe = foeOf(run, id)
      if (isOwn && foe) floatUp(run, foe)
    },
  },
  move(run, moon) {
    const foe = foeOf(run, moon.foe)
    if (!foe) {
      moon.lasts = 0
      return
    }
    if (moon.since !== null) return
    moon.x = foe.x
    moon.y = foe.y - foe.height / 2
    const isUp = moon.age < LEAST_STEPS || !foe.isGrounded
    if (isUp && moon.age < MOST_STEPS) {
      foe.vy -= LIFTS
      // It is too much astonished to do any harm.
      foe.stunSteps = Math.max(foe.stunSteps, AMAZED)
      foe.dazedSteps = Math.max(foe.dazedSteps, AMAZED)
      return
    }
    moon.since = moon.age
    moon.lasts = moon.age + STAYS_DOWN
    if (foe.dazedSteps <= AMAZED) foe.dazedSteps = 0
    if (isUp) return
    tell(run, "moonInABucket", { x: foe.x, y: foe.y }, REACH)
    for (const other of foesNear(run, { x: foe.x, y: foe.y }, REACH)) {
      hit(run, other, mightOf(run) * THUMP, foe.x)
    }
  },
}
