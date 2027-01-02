import { boxOf, isClear } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { nextIdIn } from "@/src/sim/room"
import type { Room } from "@/src/sim/state"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import type { Foe } from "./foe"
import type { FoeName } from "./index"

/*
 * Some foes are so small that one of them is nothing. Where there is one, there are
 * several, and each is a foe like any other.
 */

/** No room has more of a kind than so many swarms of it. */
const MOST_SWARMS = 2
/** Around the first of them, in cells. */
const AROUND = [
  [1, 0],
  [-1, 0],
  [0, -1],
  [1, -1],
  [-1, -1],
  [0, 1],
] as const

/** So many of this kind come where one is meant. */
const swarmOf = (kind: FoeName) => kindOf(kind).swarm ?? 1

/** Puts the others of its swarm around a small one. Tells who they are. */
export const joinSwarm = (room: Room, one: Foe): Foe[] => {
  const size = swarmOf(one.kind)
  const here = room.foes.filter(({ kind }) => kind === one.kind).length
  const wanted = Math.min(size - 1, MOST_SWARMS * size - here)
  const others: Foe[] = []
  if (one.reign) return others
  for (const [aside, down] of AROUND) {
    if (others.length >= wanted) break
    const [x, y] = [one.x + aside * CELL, one.y + down * CELL]
    const other = createFoe(one.kind, nextIdIn(room), x, y)
    const { left, right, top } = boxOf(other)
    const wide = (room.grid[0].length - 1) * CELL
    if (left < CELL || right > wide || top < CELL) continue
    if (!isClear(other, room.grid)) continue
    room.foes.push(other)
    others.push(other)
  }
  return others
}

/** Gives each small one in a room the others of its swarm. */
export const gatherSwarms = (room: Room) => {
  // Those that join them have no swarms of their own.
  const first = room.foes.slice()
  for (const one of first) joinSwarm(room, one)
  room.lostFoes = room.foes.length
}
