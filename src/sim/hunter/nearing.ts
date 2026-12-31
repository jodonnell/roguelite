import type { Run } from "@/src/sim/state"
import { hunterOf } from "./hunter"
import { doorsFrom } from "./roads"

/*
 * What can be known of the hunter before it is there: how near it is, and by which door
 * it would come. All that warns of it asks here.
 */

export type Nearing = Readonly<{
  /** So many rooms away. At 0 it is in the room of the hero. */
  rooms: number
  /** From 0, as far away as it is noticed, to 1, in the same room. */
  near: number
  /** The door of this room behind which it is, by its number, if it is next door. */
  door: number | null
}>

/** It is noticed from so many rooms away. */
const NOTICED_FROM = 2
const TWO_AWAY = 0.2
const NEXT_DOOR = [0.45, 0.95] as const
/** From as far as this, it is as good as across the whole room. */
const ACROSS = 1920

export const nearingOf = (run: Run): Nearing | null => {
  const hunter = hunterOf(run)
  if (!hunter) return null
  if (hunter.room === run.at) return { rooms: 0, near: 1, door: null }
  const rooms = doorsFrom(run, run.at).get(hunter.room) ?? Infinity
  if (rooms > NOTICED_FROM) return null
  if (rooms > 1) return { rooms, near: TWO_AWAY, door: null }
  const { exits } = run.castle.rooms[run.at]
  const door = exits.findIndex(({ to }) => to === hunter.room)
  const its = run.castle.rooms[hunter.room].exits.findIndex(
    ({ to }) => to === run.at,
  )
  // The way out of a hidden room is no door.
  if (door < 0 || its < 0) return { rooms, near: NEXT_DOOR[0], door: null }
  const { box } = run.rooms[hunter.room].doors[its]
  const { x, y, height } = hunter.foe
  const far = Math.hypot(
    (box.left + box.right) / 2 - x,
    (box.top + box.bottom) / 2 - y + height / 2,
  )
  const [least, most] = NEXT_DOOR
  const near = most - (most - least) * Math.min(1, far / ACROSS)
  return { rooms, near, door }
}
