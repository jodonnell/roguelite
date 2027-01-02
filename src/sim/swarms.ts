import { type Box, boxOf, createBody, isClear, overlaps } from "./body"
import { isPlugged } from "./furniture/plug"
import { CELL, cellAt } from "./grid"
import { nextIdIn } from "./room"
import type { Room } from "./state"
import type { Foe } from "./foes/foe"
import { createFoe, kindOf } from "./stepFoes"
import { isOnThreshold } from "./threshold"

/** However many swarms of a kind there are in a room, it holds no more than so many. */
const MOST = 8
/** They lie so close together, and nearer to the first than this. */
const APART = 6
const FARTHEST = 3 * CELL
/** And so far from each door. */
const AT_DOOR = 2 * CELL

/** Whoever comes in by that door would stand in it. */
const isBeside = (one: Box, door: Box) =>
  one.left < door.right + AT_DOOR &&
  one.right > door.left - AT_DOOR &&
  one.top < door.bottom + CELL &&
  one.bottom > door.top - CELL

const isHeld = ({ grid }: Room, x: number, y: number) => {
  const under = cellAt(grid, Math.floor(x / CELL), Math.round(y / CELL))
  return under === "solid" || under === "platform"
}

/** Puts the others of its swarm beside one of the tiniest foes. Tells who they are. */
export const joinSwarm = (room: Room, first: Foe): Foe[] => {
  const { kind, homeX, homeY, width, height } = first
  const { swarm = 1, flies } = kindOf(kind)
  const others: Foe[] = []
  // A champion is enough to look at.
  if (room.foes.some(({ reign }) => reign)) return others
  for (let i = 0; others.length + 1 < swarm; i += 1) {
    const aside = (width + APART) * (1 + (i >> 1)) * (i % 2 ? -1 : 1)
    if (Math.abs(aside) >= FARTHEST) break
    if (room.foes.filter((foe) => foe.kind === kind).length >= MOST) break
    const x = homeX + aside
    const body = createBody(x, homeY, width, height)
    const isTaken = room.foes.some((foe) => overlaps(boxOf(body), boxOf(foe)))
    if (isTaken || isOnThreshold(room, { x, y: homeY })) continue
    if (room.doors.some(({ box }) => isBeside(boxOf(body), box))) continue
    if (!flies && !isHeld(room, x, homeY)) continue
    if (!isClear(body, room.grid) || isPlugged(room, boxOf(body))) continue
    const other = createFoe(kind, nextIdIn(room), x, homeY)
    room.foes.push(other)
    others.push(other)
  }
  return others
}

/** Where the tiniest foes are, there is a whole heap of them, side by side. */
export const gatherSwarms = (room: Room) => {
  for (const first of room.foes.slice()) joinSwarm(room, first)
  room.lostFoes = room.foes.length
}
