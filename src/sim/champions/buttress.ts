import { boxOf, isLedgeAhead, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Champion } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

const RAMS = 3
const RAM_SPEED = 14
/** It gives up after so long, on a floor without an end. */
const RAM_STEPS = 62
const TURNED_AT = 14

/** A stone hangs loose for so long before it falls. */
const LOOSE_STEPS = 42
const STONE = { look: "masonry", size: 70, damage: 14, gravity: 1.1 } as const
/** The ceiling is looked for this high up. If it is higher, stones come from there. */
const CEILING = 16
const TRIPPED_STEPS = 150
const TRIP_DAMAGE = 14

/** Under what the hero stands under, or right at the top of what is seen. */
const ceilingOver = (run: Run, x: number, y: number) => {
  const { grid } = run.rooms[run.at]
  const column = Math.floor(x / CELL)
  const row = Math.floor(y / CELL) - 1
  for (let up = 1; up < CEILING; up += 1) {
    if (cellAt(grid, column, row - up) === "solid") return (row - up + 1) * CELL
  }
  return (row - CEILING + 1) * CELL
}

/** Its bang has gone through all of the house: a stone comes loose over the hero. */
const shakeLoose = (run: Run) => {
  const { x, y } = run.hero
  const top = ceilingOver(run, x, y)
  const place = { x, y: top + STONE.size, vx: 0, vy: 0 }
  launch(run, { ...STONE, ...place, waits: LOOSE_STEPS })
}

/** Has it fall over a stone that lies in its way. Tells whether it did. */
const trip = (foe: Foe, run: Run): boolean => {
  const stone = run.shots.find(
    (shot) => shot.look === "rubble" && overlaps(boxOf(shot), boxOf(foe)),
  )
  if (!stone) return false
  run.shots = run.shots.filter((other) => other !== stone)
  const { x, y } = stone
  run.events.push({ type: "burst", x, y: y - stone.height / 2, shot: "rubble" })
  dazeLord(run, foe, TRIPPED_STEPS)
  const way = foe.facing > 0 ? -1 : 1
  hurtFoe(run, foe, TRIP_DAMAGE, way, { isLight: true, isMighty: true })
  return true
}

/**
 * It rams from wall to wall. Each bang shakes a stone loose over the hero, and that
 * lies there then. Get it between you: it looks where it is going as little as ever.
 */
export const buttress: Champion = {
  name: "Old Cornerstone",
  greeting: "I carry this castle. Alone. Every day.",
  size: 1.4,
  crown: 24,
  health: 2.5,
  chances: 2,
  gold: 50,
  traits: { softness: softWhenDazed },
  trick: {
    windupSteps: 48,
    againSteps: 34,
    restSteps: 64,
    prepare(foe, _, left) {
      foe.vx *= 0.8
      if (foe.reign?.beat && left === TURNED_AT) {
        foe.facing = foe.facing > 0 ? -1 : 1
      }
    },
    strike(foe, run) {
      if (trip(foe, run)) return "on"
      const { grid } = run.rooms[run.at]
      foe.vx = foe.facing * RAM_SPEED
      const isStopped =
        (foe.hitWall && foe.moodSteps > 1) ||
        isLedgeAhead(foe, grid, foe.facing)
      if (!isStopped && foe.moodSteps < RAM_STEPS) return "on"
      if (isStopped) {
        foe.vx = 0
        run.events.push({ type: "thud", x: foe.x, y: foe.y })
        shakeLoose(run)
      }
      return (foe.reign?.beat ?? 0) >= RAMS - 1 ? "done" : "again"
    },
  },
}
