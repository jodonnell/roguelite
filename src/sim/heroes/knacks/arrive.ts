import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { type Hero, refresh } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { floorUnder } from "@/src/sim/trinkets/ground"
import { tellOf } from "@/src/sim/trinkets/trinket"
import type { MagpieKnack } from "./magpie"
import { mark } from "./marks"

const BEYOND = 18
const SAFE_AFTER = 14
const ARRIVE_FREEZE = 5
const HOP = 9

/** Whether there is room for the hero with its feet here, and floor somewhere below. */
const isRoomAt = (run: Run, { width, height }: Hero, x: number, y: number) => {
  const { grid } = run.rooms[run.at]
  const half = width / 2
  const isInside = x - half > CELL && x + half < (grid[0].length - 1) * CELL
  if (!isInside || floorUnder(run, { x, y: y - 10 }) === null) return false
  return [-half, 0, half].every((aside) =>
    [2, height / 2, height - 2].every(
      (up) => !isStoneAt(grid, x + aside, y - up),
    ),
  )
}

/**
 * With the other end of the string, it is where its loot is: behind the foe that was
 * hit, or before it with a wall in the way. Without room for it, it stays.
 */
export const arrive = (
  state: MagpieKnack,
  run: Run,
  foe: Foe,
  way: Direction,
) => {
  const { hero, stats } = run
  const away = (foe.width + hero.width) / 2 + BEYOND
  const side = ([way, -way] as Direction[]).find((one) =>
    isRoomAt(run, hero, foe.x + one * away, foe.y),
  )
  if (!side) return
  const from = { x: hero.x, y: hero.y - hero.height / 2 }
  const x = foe.x + side * away
  Object.assign(hero, { x, wasX: x, y: foe.y, wasY: foe.y })
  hero.vx = 0
  hero.vy = foe.isGrounded ? 0 : -HOP
  hero.isGrounded = foe.isGrounded
  hero.isJumping = false
  hero.facing = side === 1 ? -1 : 1
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_AFTER)
  refresh(hero, stats)
  state.pull = null
  state.jump = { ...from, steps: 0 }
  mark(state, foe)
  run.freeze = Math.max(run.freeze, ARRIVE_FREEZE)
  tellOf(run, "arrived", 0.2, { x, y: hero.y - hero.height / 2 })
}
