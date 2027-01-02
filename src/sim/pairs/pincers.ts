import { isLedgeAhead } from "@/src/sim/body"
import { REARS_AT, WINDUP_STEPS } from "@/src/sim/foes/candleback"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import { bothTo, daze, type Pair } from "./pair"

const LEAST = 2.6 * CELL
const MOST = 10 * CELL
const SPEED = 12
const CHARGE_STEPS = 80
/** What they do to each other, but they never fell each other. */
const CRASH_DAMAGE = 12
const BOUNCE_SPEED = 9
const DAZED_STEPS = 110

const facing = (foe: Foe, other: Foe) => {
  foe.facing = other.x < foe.x ? -1 : 1
}

/** Whether they can walk to each other, over slopes too, but not over spikes. */
const isOneFloor = (a: Foe, b: Foe, grid: Grid) => {
  const [from, to] = [a.x, b.x].sort((x, y) => x - y)
  for (let x = from; x < to; x += CELL / 2) {
    const floor = walkTo(grid, a, x)
    if (floor === null) return false
    const row = Math.floor(floor / CELL) - 1
    if (cellAt(grid, Math.floor(x / CELL), row) === "spikes") return false
  }
  const end = walkTo(grid, a, b.x)
  return end !== null && Math.abs(end - b.y) <= 4
}

/**
 * Two that charge do it at the same time, from both sides. There is no way out but
 * up: jump, and they run into each other.
 */
export const pincers: Pair = {
  name: "Pincers",
  leads: ["candleback"],
  mates: ["candleback"],
  fits({ lead, mate }, { hero, rooms, at }) {
    if (!lead.isGrounded || !mate.isGrounded) return false
    const [a, b] = [lead.x - hero.x, mate.x - hero.x]
    if (a * b > 0) return false
    const ways = [Math.abs(a), Math.abs(b)]
    if (!ways.every((way) => way > LEAST && way < MOST)) return false
    const { grid } = rooms[at]
    const floor = walkTo(grid, lead, hero.x) ?? Infinity
    const above = floor - hero.y
    return above <= 2 * CELL && above >= -4 && isOneFloor(lead, mate, grid)
  },
  act(team, run, beat) {
    const { lead, mate } = team
    if (beat === 0) {
      if (lead.mood !== "windup") {
        bothTo(team, "windup")
        // They have noticed the hero by now, and rear up at once.
        lead.moodSteps = REARS_AT
        mate.moodSteps = REARS_AT
      }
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
        daze(foe, DAZED_STEPS)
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
