import { isLedgeAhead } from "@/src/sim/body"
import { type Foe, setMood, turnToHero } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { bothTo, daze, type Pair } from "./pair"

const WITHIN = 7 * CELL
/** The hero is this far from the pie, so that there is time to see the pot come. */
const LEAST = 4.5 * CELL
const MOST = 14 * CELL
const ABOVE = 2 * CELL
const WALK_SPEED = 4.5
const WALK_STEPS = 110
/** Between the two as the one is laid before the other. */
const GAP = 8
const WINDUP_STEPS = 50
const SPEED = 8.5
const ROLL_STEPS = 119
const DAZED_STEPS = 100
const INK = { damage: 16, speed: 15, size: 40 }

/** Whether one could walk from here to there, so that a pot can roll there. */
const isOneFloor = (
  foe: Foe,
  to: Readonly<{ x: number; y: number }>,
  run: Run,
) => {
  const { grid } = run.rooms[run.at]
  const way = Math.sign(to.x - foe.x)
  for (let x = foe.x; (to.x - x) * way > 0; x += (way * CELL) / 2) {
    if (walkTo(grid, foe, x) === null) return false
  }
  return true
}

/** The ink of the pot, in the face of who threw it. */
const payBack = (pie: Foe, pot: Foe | undefined, run: Run) => {
  const x = pie.aimX
  const y = pie.y - pie.height / 2
  launch(run, {
    look: "blot",
    size: INK.size,
    damage: INK.damage,
    gravity: 0,
    isFriendly: true,
    // It doesn't hit the pot that it comes from.
    struck: pot ? [pot.id] : [],
    x,
    y,
    vx: Math.sign(pie.x - x) * INK.speed,
    vy: 0,
    lasts: ROLL_STEPS,
  })
  daze(pie, DAZED_STEPS)
}

/**
 * A pork pie gets a flying pot down before it on the floor, and bowls it at the hero with its pin.
 * Jump over it. Or strike it on its way: then all of its ink goes back into the pie's face.
 */
export const skittles: Pair = {
  name: "Skittles",
  leads: ["crumbailiff"],
  mates: ["sloshpot"],
  fits({ lead, mate }, run) {
    const { hero } = run
    const far = Math.abs(hero.x - lead.x)
    return (
      lead.isGrounded &&
      lead.attack === "" &&
      Math.abs(lead.x - mate.x) < WITHIN &&
      Math.abs(lead.y - mate.y) < WITHIN &&
      far > LEAST &&
      far < MOST &&
      Math.abs(hero.y - lead.y) < ABOVE &&
      isOneFloor(lead, { x: mate.x, y: lead.y }, run) &&
      isOneFloor(lead, hero, run)
    )
  },
  act(team, run, beat) {
    const { lead: pie, mate: pot } = team
    const { grid } = run.rooms[run.at]
    pie.vx = 0
    // Where the pot is once it has been thrown, as it may be gone when that is asked.
    pie.aimX = beat > 1 ? pot.x : pie.x
    switch (beat) {
      case 0: {
        turnToHero(pie, run)
        const from = (pie.width + pot.width) / 2 + GAP
        const left = pie.x + pie.facing * from - pot.x
        const down = pie.y - pot.y
        pot.vx = Math.max(-WALK_SPEED, Math.min(WALK_SPEED, left))
        // It comes down to be bowled.
        pot.vy = Math.max(-WALK_SPEED, Math.min(WALK_SPEED, down))
        if (Math.abs(left) > 1) pot.facing = left < 0 ? -1 : 1
        if (pie.moodSteps > WALK_STEPS) return "done"
        if (Math.max(Math.abs(left), Math.abs(down)) > WALK_SPEED) return "on"
        pot.facing = pie.facing
        bothTo(team, "windup")
        return "next"
      }
      case 1:
        pot.vx = 0
        pot.vy = 0
        if (pie.moodSteps < WINDUP_STEPS) return "on"
        bothTo(team, "strike")
        return "next"
      default: {
        const isStopped =
          (pot.hitWall && pot.moodSteps > 1) ||
          isLedgeAhead(pot, grid, pot.facing)
        if (isStopped || pot.moodSteps >= ROLL_STEPS) {
          pot.vx = 0
          if (isStopped) run.events.push({ type: "thud", x: pot.x, y: pot.y })
          daze(pot, DAZED_STEPS)
          setMood(pie, "rest")
          return "done"
        }
        pot.vx = pot.facing * SPEED
        return "on"
      }
    }
  },
  breaks({ lead: pie, mate: pot }, run) {
    if (pie && pie.aimX !== pie.x) payBack(pie, pot, run)
    if (pot) pot.vx = 0
  },
}
