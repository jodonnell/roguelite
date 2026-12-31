import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Alight } from "./alight"

/*
 * The window behind a boss comes alight as the boss loses its health: first the middle
 * of its picture, then all of it, and with the last blow the whole hall.
 */

type Stage = Readonly<{
  /** How far from the middle of the window panes catch light, and how much of it. */
  reach: number
  most: number
}>

/** What each third of its health is worth, but for the last. */
const STAGES: readonly Stage[] = [
  { reach: 270, most: 0.65 },
  { reach: 640, most: 0.9 },
]
/** What hangs around the window in its hall comes alight less, and with each third. */
const HALL = { reach: 1500, most: 0.3 }

/** How many thirds of `most` are gone. */
export const thirdsLost = (health: number, most: number): number =>
  most <= 0 ? 0 : Math.max(0, Math.min(3, Math.floor(3 - (3 * health) / most)))

const healthOfLords = (run: Run) =>
  run.rooms[run.at].foes.reduce(
    (sum, { kind, health }) =>
      kindOf(kind).isBoss ? sum + Math.max(0, health) : sum,
    0,
  )

export const createBossLight = () => {
  /** What they had when they were at their best: some begin with less than others. */
  let most = 0
  let stage = 0
  return {
    /** The part of the window that is alight by now, from 0 to 1. */
    part: () => stage / (STAGES.length + 1),
    forget() {
      most = 0
      stage = 0
    },
    /** Tells whether more of the window has come alight. */
    step(
      run: Run,
      alight: Alight,
      { x, y }: Readonly<{ x: number; y: number }>,
    ) {
      const health = healthOfLords(run)
      most = Math.max(most, health)
      const lost = Math.min(STAGES.length, thirdsLost(health, most))
      // With nobody left the room is won, and all of it comes alight anyway.
      if (health === 0 || lost <= stage) return false
      stage = lost
      const { reach, most: light } = STAGES[stage - 1]
      alight.spread(x, y, HALL.reach, HALL.most * stage)
      alight.spread(x, y, reach, light)
      return true
    },
  }
}
