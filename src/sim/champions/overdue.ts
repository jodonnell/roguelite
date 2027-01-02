import { type Foe, turnToHero } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Champion, TRICK } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

/** For so long it fades, and then it is somewhere else. */
const FADE_STEPS = 20
const WINDUP_STEPS = 70
const ASIDE = 5.5 * CELL
const SWEEP_SPEED = 14
const SWEEP_STEPS = 56
const BREATHLESS_STEPS = 125

/** Whether all of it has air around it there. */
const hasRoom = (foe: Foe, run: Run, x: number, y: number) => {
  const { grid } = run.rooms[run.at]
  const cell = (at: number) => Math.floor(at / CELL)
  const last = grid[0].length - 1
  if (cell(x - foe.width / 2) < 1 || cell(x + foe.width / 2) >= last)
    return false
  return [-0.5, 0, 0.5].every((across) =>
    [0.02, 0.5, 1].every(
      (up) => !isStoneAt(grid, x + across * foe.width, y - up * foe.height),
    ),
  )
}

/** Goes to the other side of the hero, or as near to that as there is room. */
const moveBehind = (foe: Foe, run: Run) => {
  const { hero } = run
  // As high as the hero, but never with its hem in the floor.
  const y = Math.min(hero.y, hero.y - (hero.height - foe.height) / 2)
  const way = foe.x < hero.x ? 1 : -1
  for (const aside of [way * ASIDE, way * ASIDE * 0.75, -way * ASIDE]) {
    if (!hasRoom(foe, run, hero.x + aside, y)) continue
    foe.x = hero.x + aside
    foe.y = y
    break
  }
  turnToHero(foe, run)
}

/** How much there is to be seen of it now, from 0 to 1. */
export const seenOfMatron = ({ mood, moodSteps, attack }: Foe): number =>
  mood === "windup" && attack === TRICK
    ? Math.min(1, Math.abs(FADE_STEPS - moodSteps) / FADE_STEPS)
    : 1

/** It says "hush", is gone, and comes from behind. Turn round and jump: that was all her breath. */
export const overdue: Champion = {
  name: "Matron Hush",
  greeting: "Shh. You are three years late.",
  size: 1.15,
  crown: 18,
  health: 3.8,
  chances: 2,
  gold: 50,
  // Gold is beneath her: she stays, and fights.
  traits: { steals: 0, softness: softWhenDazed },
  trick: {
    windupSteps: WINDUP_STEPS,
    restSteps: 90,
    prepare(foe, run, left) {
      foe.vx = 0
      foe.vy = 0
      const gone = WINDUP_STEPS - left
      // Nothing can touch it while it isn't quite there.
      if (gone < FADE_STEPS * 1.5) foe.safeSteps = 2
      if (gone === FADE_STEPS) moveBehind(foe, run)
    },
    strike(foe, run) {
      foe.vx = foe.facing * SWEEP_SPEED
      foe.vy = 0
      const isStopped = foe.hitWall && foe.moodSteps > 1
      if (isStopped || foe.moodSteps >= SWEEP_STEPS)
        dazeLord(run, foe, BREATHLESS_STEPS)
      return "on"
    },
  },
}
