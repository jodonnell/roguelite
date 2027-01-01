import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Find } from "./find"
import { floorUnder, foesNear, hit, mightOf, putThing, tell } from "./harm"

/** Whoever is as heavy as this stays where it is. */
const HEAVY = 5
/** It hangs this far over the floor, where a sword still gets, for so long. */
const HANGS = { over: 84, steps: 110 }
const PULL = 0.16
const MOST_SPEED = 11
/** It falls by itself: this takes the weight away that it has in each step. */
const WEIGHTLESS = 0.9
/** Once it is down, it keeps its feet on the floor for so long. */
const STAYS_DOWN = 140
/** It is dazed anew in each step up there, and for no longer than that. */
const AMAZED = 2
const REACH = 130
const THUMP = 1.1

/** Has a foe float up, if it can. */
export const floatUp = (run: Run, foe: Foe) => {
  const { weight, flies } = kindOf(foe.kind)
  if (flies || weight >= HEAVY || foe.reign || foe.health <= 0) return
  const isKnown = run.finds.things.some(
    (one) => one.find === "moonInABucket" && one.foe === foe.id,
  )
  if (isKnown) return
  putThing(run, {
    find: "moonInABucket",
    x: foe.x,
    y: foe.y - foe.height / 2,
    foe: foe.id,
    reach: REACH,
    lasts: Infinity,
  })
}

/** Holds it over the floor that is under it. */
const hang = (run: Run, foe: Foe) => {
  const floor = floorUnder(run.rooms[run.at].grid, foe.x, foe.y)
  const to = (floor ?? foe.y) - HANGS.over
  const speed = (to - foe.y) * PULL
  foe.vy = Math.max(-MOST_SPEED, Math.min(MOST_SPEED, speed)) - WEIGHTLESS
  foe.vx *= 0.9
  // It is too much astonished to do any harm.
  foe.stunSteps = Math.max(foe.stunSteps, AMAZED)
  foe.dazedSteps = Math.max(foe.dazedSteps, AMAZED)
}

export const moonInABucket: Find = {
  name: "A Moon in a Bucket",
  line: "It was in the well. The well is much too heavy now.",
  does: "Enemies you hit float, and take double damage.",
  more: "Heavy enemies and bosses don't float.",
  theme: "crits",
  on: {
    foeHit(run, { foe: id }, isOwn) {
      const foe = foeWith(run, id)
      if (isOwn && foe) floatUp(run, foe)
    },
  },
  move(run, moon) {
    const foe = foeWith(run, moon.foe)
    if (!foe) {
      moon.lasts = 0
      return
    }
    if (moon.since !== null) return
    moon.x = foe.x
    moon.y = foe.y - foe.height / 2
    if (moon.age < HANGS.steps) {
      hang(run, foe)
      return
    }
    if (!foe.isGrounded && moon.age < HANGS.steps * 2) return
    moon.since = moon.age
    moon.lasts = moon.age + STAYS_DOWN
    if (foe.dazedSteps <= AMAZED) foe.dazedSteps = 0
    tell(run, "moonInABucket", { x: foe.x, y: foe.y }, REACH)
    for (const other of foesNear(run, { x: foe.x, y: foe.y }, REACH)) {
      hit(run, other, mightOf(run) * THUMP, foe.x)
    }
  },
}
