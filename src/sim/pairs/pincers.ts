import { isLedgeAhead } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, type Grid, isThin } from "@/src/sim/grid"
import { bothTo, daze, type Pair } from "./pair"

const LEAST = 2.6 * CELL
const MOST = 10 * CELL
const WINDUP_STEPS = 54
const SPEED = 12
const CHARGE_STEPS = 80
/** What they do to each other, but they never fell each other. */
const CRASH_DAMAGE = 12
const BOUNCE_SPEED = 9
const DAZED_LONGER = 70

const facing = (foe: Foe, other: Foe) => {
  foe.facing = other.x < foe.x ? -1 : 1
}

/** Whether they can walk to each other. */
const isOneFloor = (a: Foe, b: Foe, grid: Grid) => {
  const row = Math.floor((a.y + 1) / CELL)
  const [from, to] = [a.x, b.x].sort((x, y) => x - y)
  for (let x = from; x < to; x += CELL / 2) {
    const column = Math.floor(x / CELL)
    const under = cellAt(grid, column, row)
    if (under !== "solid" && !isThin(under)) return false
    if (cellAt(grid, column, row - 1) !== "empty") return false
  }
  return true
}

/**
 * Two that charge do it at the same time, from both sides. There is no way out but
 * up: jump, and they run into each other.
 */
export const pincers: Pair = {
  name: "Pincers",
  leads: ["candleback", "buttress"],
  mates: ["candleback", "buttress"],
  fits({ lead, mate }, { hero, rooms, at }) {
    if (Math.abs(lead.y - mate.y) > 4 || !lead.isGrounded || !mate.isGrounded)
      return false
    if (lead.y - hero.y > 2 * CELL || hero.y - lead.y > 4) return false
    const [a, b] = [lead.x - hero.x, mate.x - hero.x]
    if (a * b > 0) return false
    const ways = [Math.abs(a), Math.abs(b)]
    return (
      ways.every((way) => way > LEAST && way < MOST) &&
      isOneFloor(lead, mate, rooms[at].grid)
    )
  },
  act(team, run, beat) {
    const { lead, mate } = team
    if (beat === 0) {
      if (lead.mood !== "windup") bothTo(team, "windup")
      for (const [foe, other] of [
        [lead, mate],
        [mate, lead],
      ] as const) {
        facing(foe, other)
        foe.vx = 0
      }
      if (lead.moodSteps < WINDUP_STEPS) return "on"
      bothTo(team, "strike")
      return "next"
    }
    const { grid } = run.rooms[run.at]
    const near = (lead.width + mate.width) / 2 + SPEED
    if (Math.abs(lead.x - mate.x) <= near) {
      const x = (lead.x + mate.x) / 2
      run.events.push({ type: "crash", x, y: lead.y - lead.height / 2 })
      for (const foe of [lead, mate]) {
        foe.health = Math.max(1, foe.health - CRASH_DAMAGE)
        foe.vx = -foe.facing * BOUNCE_SPEED
        daze(foe, DAZED_LONGER)
      }
      return "done"
    }
    for (const foe of [lead, mate]) {
      const isStopped = foe.hitWall || isLedgeAhead(foe, grid, foe.facing)
      foe.vx = isStopped && foe.moodSteps > 1 ? 0 : foe.facing * SPEED
    }
    if (lead.moodSteps < CHARGE_STEPS) return "on"
    bothTo(team, "rest")
    return "done"
  },
}
