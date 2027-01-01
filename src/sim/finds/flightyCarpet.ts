import { boxOf, overlaps, stopAtSlant } from "@/src/sim/body"
import { isStoneAt } from "@/src/sim/grid"
import { COYOTE_STEPS, stand } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { isHeavy } from "@/src/sim/tricks/around"
import type { Find, Thing } from "./find"
import {
  floorUnder,
  helpOf,
  heroMiddle,
  hit,
  putThing,
  setTally,
  tallyOf,
  tell,
} from "./harm"

/** It unrolls so fast, and gets at least so long. */
const UNROLLS = 30
const LEAST_LONG = 270
const LONGEST = 560
/** So much of it lies behind and before the feet of whoever dashed. */
const MARGIN = 34
/** It waits for so long at most, and trembles before it lets go. */
export const CARPET_WAITS = 260
/** Let go, it falls faster and faster. */
const PULL = 1.4
const FASTEST = 24
const BLOW = 1.5
/** Whoever it wraps up can do nothing for so long. */
export const CARPET_WRAPS = 64
const LIES_STEPS = 22
const TINY = 0.5

const isActive = ({ find, since }: Thing) =>
  find === "flightyCarpet" && since === null

/** The one that still hangs in the air, if there is one. */
const carpetOf = ({ finds }: Run) => finds.things.find(isActive)

const letGo = (run: Run, carpet: Thing) => {
  carpet.since = carpet.age
  setTally(run, "flightyCarpet", 0)
  tell(run, "flightyCarpet", carpet, 0)
}

/**
 * Holds a hero who has come down on the carpet in this step. Tells whether it was in
 * the air until then.
 */
export const holdOnCarpet = (run: Run, wasGrounded: boolean): boolean => {
  const carpet = carpetOf(run)
  if (!carpet) return false
  const { hero, stats, events } = run
  const wasOn = tallyOf(run, "flightyCarpet") > 0
  const isOver = Math.abs(hero.x - carpet.x) < carpet.reach + hero.width / 2
  const isHeld =
    isOver && hero.vy >= 0 && hero.wasY <= carpet.y + TINY && hero.y >= carpet.y
  if (!isHeld) {
    if (wasOn) letGo(run, carpet)
    return false
  }
  // The floor may be as high as it is.
  const isInAir = !hero.isGrounded
  hero.y = carpet.y
  hero.vy = 0
  stopAtSlant(hero, run.rooms[run.at].grid)
  hero.cling = 0
  hero.isGrounded = true
  setTally(run, "flightyCarpet", 1)
  if (isInAir) stand(hero, stats, wasGrounded, events)
  return isInAir && !wasGrounded
}

/** It goes along under a dash, and stops at a wall. */
const unroll = (run: Run, carpet: Thing) => {
  const { hero } = run
  const { facing } = carpet
  const isDashing = hero.move === "dash"
  // Some are at the end of their dash at once, before it could hold them.
  if (isDashing && tallyOf(run, "flightyCarpet") === 0)
    carpet.y = Math.max(carpet.y, hero.y)
  const from = carpet.x - facing * carpet.reach
  const long = carpet.reach * 2
  const toHero = isDashing ? (hero.x - from) * facing + MARGIN : 0
  let next = Math.max(
    long,
    Math.min(LEAST_LONG, long + UNROLLS),
    Math.min(LONGEST, toHero),
  )
  const { grid } = run.rooms[run.at]
  if (isStoneAt(grid, from + facing * next, carpet.y - 1)) next = long
  carpet.reach = next / 2
  carpet.x = from + (facing * next) / 2
}

/** Comes down on all who are under it, and wraps up the first of them that it can. */
const fall = (run: Run, carpet: Thing, since: number) => {
  const { grid, foes } = run.rooms[run.at]
  const floor = floorUnder(grid, carpet.x, carpet.wasY - 1)
  const speed = Math.min(FASTEST, (carpet.age - since) * PULL)
  carpet.y = Math.min(carpet.y + speed, floor ?? Infinity)
  const under = {
    left: carpet.x - carpet.reach,
    right: carpet.x + carpet.reach,
    top: carpet.wasY,
    bottom: carpet.y + 1,
  }
  const met = foes.filter(
    (foe) =>
      !carpet.struck.includes(foe.id) &&
      boxesOf(foe).some((box) => overlaps(under, box)),
  )
  for (const foe of met) {
    carpet.struck.push(foe.id)
    hit(run, foe, helpOf(run) * BLOW, carpet.x)
    if (carpet.foe !== null || foe.health <= 0 || isHeavy(foe)) continue
    foe.heldSteps = Math.max(foe.heldSteps, CARPET_WRAPS)
    carpet.foe = foe.id
    carpet.lasts = carpet.age + CARPET_WRAPS
    const { left, right } = boxOf(foe)
    const middle = { x: (left + right) / 2, y: foe.y - foe.height / 2 }
    tell(run, "flightyCarpet", middle, 70)
  }
  if (floor !== null && carpet.y >= floor)
    carpet.lasts = Math.min(carpet.lasts, carpet.age + LIES_STEPS)
}

export const flightyCarpet: Find = {
  name: "The Flighty Carpet",
  line: "It was promised a quiet hall, and somebody's cat.",
  does: "Dash in the air: a carpet catches you.",
  more: "Leave it, and it drops on enemies.",
  theme: "helpers",
  on: {
    dash(run, { direction }) {
      const { hero, finds } = run
      // It has only just left another one.
      const isFromCarpet = finds.things.some(
        ({ find, since, age }) =>
          find === "flightyCarpet" && since !== null && age - since <= 1,
      )
      if (hero.coyote >= COYOTE_STEPS - 1 && !isFromCarpet) return
      const old = carpetOf(run)
      if (old) letGo(run, old)
      putThing(run, {
        find: "flightyCarpet",
        x: heroMiddle(run).x,
        y: hero.y,
        reach: MARGIN,
        // Some jump back.
        facing: hero.vx * direction < 0 ? (direction > 0 ? -1 : 1) : direction,
        lasts: Infinity,
      })
      tell(run, "flightyCarpet", { x: hero.x, y: hero.y }, 0)
    },
  },
  enter: (run) => setTally(run, "flightyCarpet", 0),
  move(run, carpet) {
    if (carpet.foe !== null) return
    if (carpet.since !== null) {
      fall(run, carpet, carpet.since)
      return
    }
    unroll(run, carpet)
    if (carpet.age >= CARPET_WAITS) letGo(run, carpet)
  },
}
