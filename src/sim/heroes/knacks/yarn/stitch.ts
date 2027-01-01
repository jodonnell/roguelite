import { boxOf, type Direction, middleOf, overlaps } from "@/src/sim/body"
import { foeWith } from "@/src/sim/foes/foe"
import { startMove } from "@/src/sim/hero"
import { ownStats } from "@/src/sim/ringers"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { isHeavy } from "./heavy"
import { isFirstNearer, layDown, TIGHT_STEPS } from "./tug"
import { farBetween, type Knot, tell, type Yarn } from "./yarn"

/*
 * With a thimble on, she is the needle: a tug takes her along her thread, through all
 * that is on it, and out behind the last. She winds it up on her way.
 */

const SPEED = 31
const DAMAGE = 1.6
/** So far she flies on behind the last of them. */
const PAST_STEPS = 6
const LONGEST_STEPS = 80
const STOPPED = 4
const HOP = 8
const SAFE_STEPS = 16

/** Turns a tug that has just begun into this. */
export const beginStitch = (run: Run, yarn: Yarn) => {
  const { x, y } = yarn.knots[0]
  // From here on, she flies from the last to the first.
  if (isFirstNearer(run, yarn)) yarn.knots.reverse()
  yarn.pull = { kind: "stitch", steps: 0, x, y, foe: null, past: 0 }
}

const finish = (run: Run, yarn: Yarn) => {
  const { hero, stats } = run
  yarn.balls += yarn.knots.length
  yarn.knots = []
  yarn.pull = null
  startMove(hero, "free")
  hero.airJumps = stats.airJumps
  hero.dashes = stats.dashes
  hero.vx *= 0.35
  hero.vy = -HOP
  hero.coyote = 2
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  tell(run, "arrive", middleOf(hero))
}

const pierce = (run: Run, yarn: Yarn, knot: Knot) => {
  yarn.knots.pop()
  yarn.balls += 1
  const foe = foeWith(run, knot.foe)
  if (!foe) return
  const way: Direction = run.hero.vx < 0 ? -1 : 1
  tell(run, "pierce", middleOf(foe))
  hurtFoe(run, foe, ownStats(run).damage * DAMAGE, way, { kind: "knack" })
  if (isHeavy(foe)) return
  foe.vx = way * 2
  layDown(yarn, foe)
}

export const stepStitch = (run: Run, yarn: Yarn) => {
  const { hero } = run
  const { pull } = yarn
  if (pull?.kind !== "stitch") return
  pull.steps += 1
  if (pull.steps <= TIGHT_STEPS || hero.move === "hurt") return
  if (hero.move !== "knack") startMove(hero, "knack")
  const flown = pull.steps - TIGHT_STEPS
  const hasLetGo =
    hero.jumpWait > 0 || hero.attackWait > 0 || hero.dashWait * hero.dashes > 0
  const moved = Math.hypot(hero.x - hero.wasX, hero.y - hero.wasY)
  // As she hits somebody, all stands still for a moment.
  const sincePierced = pull.steps - (pull.piercedAt ?? 0)
  const isStopped = flown > 2 && sincePierced > 2 && moved < STOPPED
  const isOver = flown > LONGEST_STEPS || (pull.past ?? 0) > PAST_STEPS
  if ((flown > 2 && hasLetGo) || isStopped || isOver) {
    finish(run, yarn)
    return
  }
  const knot = yarn.knots.at(-1)
  if (!knot) {
    pull.past = (pull.past ?? 0) + 1
    return
  }
  const at = middleOf(hero)
  const foe = foeWith(run, knot.foe)
  const isIn = !!foe && overlaps(boxOf(hero), boxOf(foe))
  const far = Math.max(1, farBetween(at, knot))
  if (far < SPEED || (isIn && Math.abs(knot.x - at.x) < SPEED)) {
    pull.piercedAt = pull.steps
    pierce(run, yarn, knot)
    // What is stuck in a wall is where she ends.
    if (knot.foe === null) finish(run, yarn)
    return
  }
  Object.assign(pull, { x: knot.x, y: knot.y })
  if (Math.abs(knot.x - at.x) > SPEED) hero.facing = knot.x < at.x ? -1 : 1
  hero.vx = ((knot.x - at.x) / far) * SPEED
  hero.vy = ((knot.y - at.y) / far) * SPEED
}
