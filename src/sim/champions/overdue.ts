import { type Foe, turnToHero } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { overdue as plain } from "@/src/sim/foes/overdue"
import { type Champion, HAIL_STEPS, TRICK } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

/**
 * In which step of its trick it does what: with a finger to its lips it fades, is gone, is
 * there again on the other side, towers over the hero, and throws its arms up.
 */
export const HUSH = {
  fades: 24,
  gone: 38,
  there: 54,
  tells: 84,
  sweeps: 100,
} as const
const ASIDE = 5.5 * CELL
const SWEEP_SPEED = 14
const SWEEP_STEPS = 56
const BREATHLESS_STEPS = 125
/** So long it takes her to come down out of a pose. */
const SETTLES = 8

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
  mood !== "windup" || attack !== TRICK
    ? 1
    : moodSteps < HUSH.gone
      ? Math.min(1, (HUSH.gone - moodSteps) / (HUSH.gone - HUSH.fades))
      : Math.min(1, (moodSteps - HUSH.gone) / (HUSH.there - HUSH.gone))

/** Whether she stands as high as a door: while she reads her bill, and as she says hush. */
const isUpright = ({ mood, moodSteps, attack, reign }: Foe) =>
  mood === "windup"
    ? attack === TRICK || moodSteps < SETTLES
    : mood === "strike"
      ? moodSteps < SETTLES
      : mood === "idle" && reign?.attacks === 0 && moodSteps < HAIL_STEPS * 2

/** Then all of her can be hit, and it hurts nobody. */
const uprightBox = ({ x, y, width, height }: Foe) => ({
  left: x - width * 0.66,
  right: x + width * 0.66,
  top: y - height * 2.15,
  bottom: y,
})

/** It says "hush", is gone, and comes from behind. Turn round and jump: that was all her breath. */
export const overdue: Champion = {
  name: "Matron Hush",
  greeting: "Shh. You are three years late.",
  size: 1.15,
  crown: 18,
  health: 3.8,
  chances: 2,
  gold: 50,
  traits: {
    // Gold is beneath her: she stays, and fights.
    steals: 0,
    softness: softWhenDazed,
    parts: (foe) => [
      ...(plain.parts?.(foe) ?? []),
      ...(isUpright(foe) ? [{ box: uprightBox(foe), hurts: false }] : []),
    ],
  },
  trick: {
    windupSteps: HUSH.sweeps,
    restSteps: 90,
    prepare(foe, run, left) {
      foe.vx = 0
      foe.vy = 0
      const at = HUSH.sweeps - left
      // Nothing can touch it while it isn't quite there.
      if (at > HUSH.fades && at < HUSH.there) foe.safeSteps = 2
      if (at === HUSH.gone) moveBehind(foe, run)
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
