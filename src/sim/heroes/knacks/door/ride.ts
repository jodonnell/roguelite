import type { Box, Direction } from "@/src/sim/body"
import { lateWay, startMove } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import { type DoorwardKnack, type Place, tell } from "./door"

/*
 * With the door, he can't dash: he throws it down and himself on top of it, and off
 * they go, over whoever stands there.
 */

const RIDE_SPEED = 20
/** Downhill it gets faster, up to this. */
const MOST_SPEED = 28
const DOWNHILL = 0.5
const LEAST_STEPS = 12
const MOST_STEPS = 46
/** For so long it stays in the air, if that is where he throws himself on it. */
const AIR_STEPS = 9
const SAFE_STEPS = 12
const AHEAD = 96
const HIGH = 74

/** Takes over a dash that has just begun. */
export const tryRide = (state: DoorwardKnack, run: Run) => {
  const { hero } = run
  if (hero.move !== "dash" || state.door) return
  state.ride = { steps: 0, way: lateWay(hero) || hero.facing, struck: [] }
  startMove(hero, "knack")
  tell(run, "sledge", 0, hero)
}

/** Whom he meets on it. */
export const bowlBox = ({ x, y }: Readonly<Place>, way: Direction): Box => {
  const front = x + way * AHEAD
  return {
    left: Math.min(x, front),
    right: Math.max(x, front),
    top: y - HIGH,
    bottom: y + 4,
  }
}

const bowl = (state: DoorwardKnack, run: Run): boolean => {
  const { ride: now } = state
  if (!now) return false
  const { hero, stats } = run
  const front = hero.x + now.way * AHEAD
  const box = bowlBox(hero, now.way)
  const before = now.struck.length
  const heavy = run.rooms[run.at].foes
    .filter((foe) => isHeavy(foe) && foe.safeSteps === 0)
    .map(({ id }) => id)
  const { way, struck } = now
  hitIn(run, box, () => stats.doorDamage, {
    kind: "knack",
    struck,
    wayTo: () => way,
  })
  const isStopped = struck.slice(before).some((id) => heavy.includes(id))
  if (struck.length > before) {
    hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
    tell(run, "bowl", 0.15, { x: front, y: hero.y })
  }
  return isStopped
}

export const ride = (state: DoorwardKnack, run: Run) => {
  const { hero } = run
  const { ride: now } = state
  if (!now) {
    startMove(hero, "free")
    return
  }
  now.steps += 1
  const late = lateWay(hero)
  if (late !== 0 && late !== now.way) {
    now.way = late
    hero.vx = -hero.vx
  }
  const { steps, way } = now
  hero.facing = way
  const isDownhill = hero.isGrounded && hero.y > hero.wasY + 1
  const speed = Math.abs(hero.vx)
  // The wall has taken all of it since the last step.
  const hasHitWall = steps > 1 && speed < 1
  const most = Math.min(MOST_SPEED, Math.max(RIDE_SPEED, speed + DOWNHILL))
  hero.vx = way * (isDownhill ? most : Math.max(RIDE_SPEED, speed - DOWNHILL))
  if (!hero.isGrounded && steps < AIR_STEPS) hero.vy = 0
  const isStopped = bowl(state, run) || hasHitWall
  const isDone =
    steps >= MOST_STEPS || (steps >= LEAST_STEPS && !hero.held.dash)
  const wantsOut = hero.jumpWait > 0 || hero.attackWait > 0
  if (!isStopped && !isDone && !wantsOut) return
  state.ride = null
  startMove(hero, "free")
  if (isStopped) {
    hero.vx = -way * 6
    hero.vy = -7
    tell(run, "bump", 0.2, { x: hero.x + way * 50, y: hero.y })
  }
}
