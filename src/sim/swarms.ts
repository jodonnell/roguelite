import { boxOf, createBody, isClear, overlaps } from "./body"
import { CELL, cellAt } from "./grid"
import { nextIdIn } from "./room"
import type { Room } from "./state"
import { createFoe, kindOf } from "./stepFoes"
import { isOnThreshold } from "./threshold"

/** However many swarms of a kind there are in a room, it holds no more than so many. */
const MOST = 8
/** They lie so close together, and no farther from the first than this. */
const APART = 6
const FARTHEST = 3 * CELL

const isHeld = ({ grid }: Room, x: number, y: number) => {
  const under = cellAt(grid, Math.floor(x / CELL), Math.round(y / CELL))
  return under === "solid" || under === "platform"
}

/** Where the tiniest foes are, there is a whole heap of them, side by side. */
export const gatherSwarms = (room: Room) => {
  // A champion is enough to look at.
  if (room.foes.some(({ reign }) => reign)) return
  const drawn = room.foes.slice()
  for (const first of drawn) {
    const { kind, homeX, homeY, width, height } = first
    const { swarm = 1 } = kindOf(kind)
    let count = 1
    for (let i = 0; count < swarm; i += 1) {
      const aside = (width + APART) * (1 + (i >> 1)) * (i % 2 ? -1 : 1)
      if (Math.abs(aside) > FARTHEST) break
      if (room.foes.filter((foe) => foe.kind === kind).length >= MOST) break
      const x = homeX + aside
      const body = createBody(x, homeY, width, height)
      const isTaken = room.foes.some((foe) => overlaps(boxOf(body), boxOf(foe)))
      if (isTaken || isOnThreshold(room, { x, y: homeY })) continue
      if (!isHeld(room, x, homeY) || !isClear(body, room.grid)) continue
      room.foes.push(createFoe(kind, nextIdIn(room), x, homeY))
      count += 1
    }
  }
  room.lostFoes = room.foes.length
}
