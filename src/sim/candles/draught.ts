import { type Body, boxOf, type Direction } from "@/src/sim/body"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import { kindOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

const CALM_STEPS = 260
const COMING_STEPS = 60
const BLOWS_STEPS = 200
const ROUND_STEPS = CALM_STEPS + COMING_STEPS + BLOWS_STEPS
/** It takes so many steps to rise, and to fall. */
const RISES = 24
/** So far it carries what is in the air, in each step. */
const HERO_BY = 3.6
const FOE_BY = 2.6
const SHOT_BY = 2.2
const LOOT_BY = 5
/** What is as heavy as this stays where it is. */
const HEAVY = 5
/** A shot this slow lies there, and doesn't fly. */
const LIES = 0.5

type Wind = Readonly<{ way: Direction; force: number; isComing: boolean }>

/** The wind now: which way it blows, how hard, from 0 to 1, and if it is about to. */
export const windAt = (step: number): Wind => {
  const now = step % ROUND_STEPS
  const way = Math.floor(step / ROUND_STEPS) % 2 === 0 ? 1 : -1
  const blown = now - CALM_STEPS - COMING_STEPS
  const force = Math.min(1, blown / RISES, (BLOWS_STEPS - blown) / RISES)
  return {
    way,
    force: Math.max(0, force),
    isComing: now >= CALM_STEPS && blown <= 0,
  }
}

/** Whether a side of a body would be in stone. */
const isBlocked = (body: Body, grid: Grid, by: number) => {
  const { left, right, top, bottom } = boxOf(body)
  const x = (by > 0 ? right : left) + by
  return [top + 1, (top + bottom) / 2, bottom - 1].some((y) =>
    isStoneAt(grid, x, y),
  )
}

const carry = (body: Body, grid: Grid, by: number) => {
  if (!isBlocked(body, grid, by)) body.x += by
}

export const draught: Candle = {
  name: "The Draught under the Door",
  rule: "A wind comes up, now from here and now from there. It carries all that is in the air.",
  riches: 0.15,
  flame: "#a9e8ff",
  step(run) {
    const { hero, rooms, at, shots, ending, step } = run
    if (ending || run.freeze > 0) return
    const { way, force, isComing } = windAt(step)
    if (isComing && !windAt(step - 1).isComing)
      tellOf(run, "draught", way > 0 ? "right" : "left", hero)
    if (force === 0) return
    const { grid, foes, loot } = rooms[at]
    const by = way * force
    if (!hero.isGrounded) carry(hero, grid, by * HERO_BY)
    for (const foe of foes) {
      const { weight, isBoss } = kindOf(foe.kind)
      const isHeld = foe.isGrounded || foe.bond || foe.reign
      if (isHeld || isBoss || weight >= HEAVY) continue
      // What is at home in the air holds against it.
      carry(foe, grid, (by * FOE_BY) / Math.max(1, weight))
    }
    for (const shot of shots) {
      const isWaiting = shot.waits && shot.age <= shot.waits
      const isLying = Math.abs(shot.vx) + Math.abs(shot.vy) < LIES
      if (!isWaiting && !isLying) shot.x += by * SHOT_BY
    }
    for (const one of loot) {
      if (!one.isGrounded && !one.isTaken) carry(one, grid, by * LOOT_BY)
    }
  },
}
