import { boxOf, type Direction, middleOf } from "@/src/sim/body"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import { STUN_BRAKING } from "@/src/sim/heroes/knacks/yarn/tug"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Find, Thing } from "./find"
import { floorUnder, foesNear, helpOf, hit, putThing, tell } from "./harm"

/** So long whoever is in a ball waits to be hit, and so long it rolls. */
const WAITS = 75
const ROLLS = 60
const ROLL_SPEED = 21
const SINKS = 14
/** What it takes from all that it runs into, and from whoever is in it at the end. */
const BOWLS = 1.5
const BURSTS = 1.2
/** How much wider the ball is than who is in it. */
const WOOL = 10
/** So long one lies there when it has come undone. */
const DIZZY = 24

const ballOf = (run: Run, foe: number): Thing | undefined =>
  run.finds.things.find((one) => one.find === "catsHelp" && one.foe === foe)

const roll = (ball: Thing, way: Direction) => {
  ball.since = ball.age
  ball.lasts = ball.age + ROLLS
  ball.facing = way
}

const wind = (run: Run, foe: Foe) => {
  if (isHeavy(foe) || ballOf(run, foe.id)) return
  const { x, y } = middleOf(foe)
  const reach = Math.max(foe.width, foe.height) / 2 + WOOL
  putThing(run, { find: "catsHelp", x, y, reach, lasts: WAITS, foe: foe.id })
  foe.stunSteps = Math.max(foe.stunSteps, WAITS)
}

const burst = (run: Run, ball: Thing, foe: Foe) => {
  ball.lasts = ball.age
  foe.vx = 0
  foe.stunSteps = DIZZY
  tell(run, "catsHelp", ball, ball.reach)
  hit(run, foe, helpOf(run) * BURSTS, foe.x - ball.facing)
}

/** Whoever flies comes down to the floor in a ball. */
const sink = (run: Run, foe: Foe) => {
  if (!kindOf(foe.kind).flies) return
  const floor = floorUnder(run.rooms[run.at].grid, foe.x, foe.y - 1) ?? foe.y
  foe.vy = Math.min(SINKS, Math.max(0, floor - foe.y)) / STUN_BRAKING
}

export const catsHelp: Find = {
  name: "The Cat's Idea of Help",
  line: "It has been at your yarn all morning, and is very proud.",
  does: "Enemies you tug are rolled into a ball.",
  more: "Hit the ball: it bowls over everybody else.",
  theme: "helpers",
  only: "grandmother",
  step(run) {
    const { knack } = run.hero
    if (knack?.of !== "grandmother") return
    for (const id of knack.laid) {
      const foe = foeWith(run, id)
      if (!foe) continue
      wind(run, foe)
      const ball = ballOf(run, id)
      // She has gone right through it, and it goes along.
      if (ball && knack.pull?.kind === "stitch") {
        roll(ball, run.hero.vx < 0 ? -1 : 1)
      }
    }
  },
  on: {
    foeHit(run, { foe, direction }) {
      const ball = foe === undefined ? undefined : ballOf(run, foe)
      // The tug itself has hurt it in the step in which it is wound up.
      if (!ball || ball.since !== null || ball.age <= 1) return
      roll(ball, direction)
      tell(run, "catsHelp", ball, 0)
    },
  },
  move(run, ball) {
    const foe = foeWith(run, ball.foe)
    if (!foe) {
      ball.lasts = ball.age
      return
    }
    Object.assign(ball, middleOf(foe))
    // It lies on the floor as it is seen, though it is wider than who is in it.
    ball.y = Math.min(ball.y, boxOf(foe).bottom - ball.reach)
    sink(run, foe)
    if (ball.since === null) return
    foe.stunSteps = Math.max(foe.stunSteps, 3)
    foe.vx = (ball.facing * ROLL_SPEED) / STUN_BRAKING
    const met = foesNear(run, ball, ball.reach).filter(
      ({ id }) => id !== foe.id && !ball.struck.includes(id),
    )
    for (const other of met) {
      ball.struck.push(other.id)
      hit(run, other, helpOf(run) * BOWLS, other.x - ball.facing)
    }
    const isStopped = foe.hitWall && ball.age > (ball.since ?? 0) + 1
    if (isStopped || met.some(isHeavy) || ball.age >= ball.lasts - 1) {
      burst(run, ball, foe)
    }
  },
}
