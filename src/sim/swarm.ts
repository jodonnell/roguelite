import { boxOf, isClear, overlaps } from "./body"
import { CELL, cellAt } from "./grid"
import { nextIdIn } from "./room"
import type { Room } from "./state"
import { createFoe, kindOf } from "./stepFoes"

/*
 * Some foes are so small that they never come alone: where the picture of a room has one,
 * there is a whole swarm.
 */

/** From one of them to the next. */
const APART = 0.8 * CELL
/** They fill up its floor from the middle out. */
const SIDES = [1, -1, 2, -2, 3, -3, 4, -4]

/** Puts the others of each swarm beside the one that is there, where there is floor. */
export const addSwarms = (room: Room) => {
  const firsts = room.foes.slice()
  for (const first of firsts) {
    let left = (kindOf(first.kind).swarm ?? 1) - 1
    /** Nobody is put beyond a wall or a gap. */
    const closed = new Set<number>()
    for (const side of SIDES) {
      if (left === 0) break
      if (closed.has(Math.sign(side))) continue
      const { homeX, homeY, kind } = first
      const one = createFoe(kind, nextIdIn(room), homeX + side * APART, homeY)
      const under = cellAt(
        room.grid,
        Math.floor(one.x / CELL),
        Math.floor(one.y / CELL),
      )
      const isHeld = under === "solid" || under === "platform"
      const isTaken = room.foes.some((foe) => overlaps(boxOf(foe), boxOf(one)))
      if (!isHeld || isTaken || !isClear(one, room.grid)) {
        closed.add(Math.sign(side))
        continue
      }
      room.foes.push(one)
      left -= 1
    }
  }
  room.lostFoes = room.foes.length
}
