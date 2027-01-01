import { isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { type Foe, setMood } from "./foe"

/*
 * What a slipsmith does to the others. Oiled, a foe hardly rests, and glides after whoever
 * runs off, also if it never walks. So nobody gets away from a company. But when the oil
 * wears off it slips, and lies there for as long as after any strike.
 */

export const OIL_STEPS = 460
/** So many steps of its rest go by in one, and of the time between two attacks. */
const HURRY = 3

/** Slower than the slowest hero: it only gets to who stops. */
export const GLIDE_SPEED = 6.4
const GLIDES_ON = 0.12
const JUMP = 4 * CELL
/** From so far off, and no nearer than so, as it is to be seen coming. */
const GLIDES = { farthest: 24 * CELL, nearest: 4.5 * CELL } as const

/** Which way one glides now, or 0 if it has no reason to or nowhere to go. */
const wayToGlide = (foe: Foe, { hero, rooms, at }: Run) => {
  if (foe.oilSteps === 0 || foe.mood !== "idle" || !foe.isGrounded) return 0
  const { grid } = rooms[at]
  const away = Math.abs(hero.x - foe.x)
  if (away < GLIDES.nearest || away > GLIDES.farthest) return 0
  const floor = walkTo(grid, foe, hero.x)
  // A hero in a jump over that floor is still on the run.
  if (floor === null || hero.y > floor + 1 || hero.y < floor - JUMP) return 0
  const way = hero.x < foe.x ? -1 : 1
  return isLedgeAhead(foe, grid, way) ? 0 : way
}

/** Between two attacks, one that is oiled glides along its floor to the hero. */
export const glide = (foe: Foe, run: Run) => {
  const way = wayToGlide(foe, run)
  if (way === 0) {
    foe.glide = 0
    return
  }
  foe.glide = Math.min(1, (foe.glide ?? 0) + GLIDES_ON)
  foe.facing = way
  foe.vx = way * GLIDE_SPEED * foe.glide
}

const isSmithHere = (run: Run) =>
  run.rooms[run.at].foes.some(({ kind }) => kind === "slipsmith")

/** One more step of being oiled. */
export const stepOil = (foe: Foe, run: Run) => {
  if (foe.oilSteps === 0) return
  // Nobody is left who tops it up.
  foe.oilSteps = isSmithHere(run) ? foe.oilSteps - 1 : 0
  if (foe.oilSteps > 0) {
    if (foe.mood === "idle" || foe.mood === "rest") foe.moodSteps += HURRY - 1
    return
  }
  setMood(foe, "rest")
  foe.vx = 0
  run.events.push({ type: "slip", x: foe.x, y: foe.y })
}
