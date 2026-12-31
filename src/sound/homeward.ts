import type { Run } from "@/src/sim/state"

/*
 * After a win light runs from the last room through the whole castle, from door to
 * door. It is drawn by the same steps, in `src/draw/castle.ts`.
 */

/** The step of the ending in which it sets out, and by which it is everywhere. */
const LIGHT_FROM = 104
const LIGHT_TO = 204
/** It takes this long from one door to the next, at most. */
const DOOR_STEPS = 13

/** How many doors each room is away from the last one. */
const doorsFrom = ({ castle }: Run) => {
  const doors = new Map([[castle.boss, 0]])
  for (const [room, far] of doors) {
    for (const next of Object.values(castle.rooms[room].exits)) {
      if (!doors.has(next)) doors.set(next, far + 1)
    }
  }
  return doors
}

type Lit = Readonly<{
  /** How many doors are left to go, and how much of the way is behind it. */
  left: number
  part: number
  /** How many of the rooms it comes to were dark. */
  lit: number
  /** Where they are, seen from the last room: from -1, left, to 1. */
  side: number
}>

/** What light comes to in just this step of the ending, if it does. */
export const litNow = (run: Run): Lit | null => {
  const doors = doorsFrom(run)
  const farthest = Math.max(1, ...doors.values())
  const doorSteps = Math.min(DOOR_STEPS, (LIGHT_TO - LIGHT_FROM) / farthest)
  const isAt = (far: number) =>
    Math.round(LIGHT_FROM + far * doorSteps) === run.endingSteps
  const here = [...doors].filter(([, far]) => isAt(far))
  if (here.length === 0) return null
  const [[, far]] = here
  const dark = here.filter(([room]) => {
    const { isVisited, fallen, lostFoes } = run.rooms[room]
    return !isVisited || fallen.length < lostFoes
  })
  const { rooms, boss } = run.castle
  const columns = here.map(([room]) => rooms[room].column - rooms[boss].column)
  const middle = columns.reduce((sum, one) => sum + one, 0) / columns.length
  return {
    left: farthest - far,
    part: far / farthest,
    lit: dark.length,
    side: Math.max(-1, Math.min(1, middle / 4)),
  }
}
