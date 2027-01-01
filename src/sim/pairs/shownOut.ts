import type { Foe } from "@/src/sim/foes/foe"
import { SWEEP_SPEED } from "@/src/sim/foes/overdue"
import { PUDDLES, SPILL_EVERY, spill } from "@/src/sim/foes/puddlewick"
import { boxOf, overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { bothTo, daze, drawBack, type Pair, swoopThere } from "./pair"

/** So near is a hero to whom the wax gets, and no nearer than this. */
const LEAST = 2 * CELL
const MOST = 6.5 * CELL
const WITHIN = 14 * CELL
/** She waits so far behind the hero. */
const ASIDE = 5.5 * CELL
const THERE_SPEED = 12
const THERE_STEPS = 80
const WINDUP_STEPS = 46
const SWEEP_STEPS = 60
const SINGED = 10
const DAZED_STEPS = 100

const sideOf = ({ x }: Foe, { hero }: Run) => (hero.x < x ? -1 : 1)

/** Whether she has air all the way from behind the hero to the candle. */
const isFree = (run: Run, lead: Foe) => {
  const { grid } = run.rooms[run.at]
  const way = sideOf(lead, run)
  const last = Math.abs(run.hero.x - lead.x) + ASIDE + CELL
  for (let far = 0; far <= last; far += CELL / 2) {
    const x = lead.x + way * far
    if (isStoneAt(grid, x, lead.y - lead.height / 2)) return false
  }
  return true
}

/**
 * The candle has the floor burn from one side, and the ghost of the librarian comes
 * from the other. Jump over her, to where she came from: then she is the one who ends
 * up in the flames.
 */
export const shownOut: Pair = {
  name: "Shown Out",
  leads: ["puddlewick"],
  mates: ["overdue"],
  fits({ lead, mate }, run) {
    const { hero, rooms, at } = run
    const away = Math.abs(hero.x - lead.x)
    const floor = walkTo(rooms[at].grid, lead, hero.x)
    return (
      lead.isGrounded &&
      away > LEAST &&
      away < MOST &&
      floor === lead.y &&
      floor - hero.y <= 2 * CELL &&
      floor - hero.y >= -4 &&
      Math.hypot(mate.x - hero.x, mate.y - hero.y) < WITHIN &&
      isFree(run, lead)
    )
  },
  act(team, run, beat) {
    const { lead: candle, mate: ghost } = team
    const { hero } = run
    candle.vx = 0
    if (beat === 0) {
      if (candle.mood !== "windup") {
        bothTo(team, "windup")
        candle.facing = sideOf(candle, run)
      }
      ghost.facing = candle.facing > 0 ? -1 : 1
      const place = { x: hero.x + candle.facing * ASIDE, y: candle.y - 4 }
      const { grid } = run.rooms[run.at]
      const isThere = swoopThere(ghost, place, THERE_SPEED, grid)
      if (!isThere && candle.moodSteps < THERE_STEPS) return "on"
      bothTo(team, "windup")
      return "next"
    }
    if (candle.mood === "windup") {
      drawBack(ghost, candle.y - 4)
      if (candle.moodSteps >= WINDUP_STEPS) bothTo(team, "strike")
      return "on"
    }
    const count = candle.moodSteps / SPILL_EVERY - 1
    if (Number.isInteger(count) && count >= 0 && count < PUDDLES)
      spill(candle, run, count, candle.facing)
    ghost.vx = ghost.facing * SWEEP_SPEED
    ghost.vy = 0
    const isInFlames = run.shots.some(
      (shot) =>
        shot.look === "puddle" &&
        !shot.isFriendly &&
        overlaps(boxOf(ghost), boxOf(shot)),
    )
    if (isInFlames) {
      ghost.health = Math.max(1, ghost.health - SINGED)
      const y = ghost.y - ghost.height / 2
      run.events.push({ type: "crash", x: ghost.x, y })
    }
    const isStopped = ghost.hitWall && ghost.moodSteps > 1
    const isOver = isInFlames || isStopped || ghost.moodSteps >= SWEEP_STEPS
    if (!isOver) return "on"
    daze(ghost, DAZED_STEPS)
    candle.mood = "rest"
    candle.moodSteps = 0
    return "done"
  },
}
