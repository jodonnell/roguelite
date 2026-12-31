import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { pieceIn } from "./secret"

type Way = Readonly<{ x: number; y: number }>

/** The door of this room that is the first on the shortest way to another one. */
const doorTo = ({ castle, at }: Run, goal: number): number => {
  const first = new Map<number, number>(
    castle.rooms[at].exits.map(({ to }, exit) => [to, exit]),
  )
  for (const [room, exit] of first) {
    if (room === goal) return exit
    for (const { to } of castle.rooms[room].exits) {
      if (to !== at && !first.has(to)) first.set(to, exit)
    }
  }
  return -1
}

/**
 * Which way the key pulls that flies along, as a way of length 1: to its keyhole, or to
 * the door that leads there. Null if there is no key.
 */
export const wayOfKey = (run: Run): Way | null => {
  const { secrets, hero, rooms, at } = run
  const laid = secrets.key === null ? undefined : secrets.laid[secrets.key]
  if (!laid) return null
  const keyhole = pieceIn(run, laid.room, laid.parts[0])
  const door = rooms[at].doors[doorTo(run, laid.room)]?.box
  const goal =
    laid.room === at
      ? keyhole && { x: keyhole.x, y: keyhole.y - CELL }
      : door && {
          x: (door.left + door.right) / 2,
          y: (door.top + door.bottom) / 2,
        }
  if (!goal) return null
  const x = goal.x - hero.x
  const y = goal.y - (hero.y - hero.height / 2)
  const far = Math.hypot(x, y) || 1
  return { x: x / far, y: y / far }
}
