import { boxOf, createBody, isClear, overlaps } from "./body"
import { type FoeName, foes } from "./foes"
import type { Foe, FoeKind } from "./foes/foe"
import { CELL, cellAt } from "./grid"
import { nextIdIn } from "./room"
import type { Room } from "./state"
import { createFoe } from "./stepFoes"
import { isOnThreshold } from "./threshold"

/** They look for a place as far from the first one as this. */
const FARTHEST = 5 * CELL
/** A champion wants to be looked at: there are no more than this about it. */
const COURT = 7

const isFree = (room: Room, kind: FoeName, x: number, y: number): boolean => {
  const { width, height } = foes[kind]
  const body = createBody(x, y, width, height)
  const under = cellAt(room.grid, Math.floor(x / CELL), Math.floor(y / CELL))
  return (
    isClear(body, room.grid) &&
    !isOnThreshold(room, { x, y }) &&
    (under === "solid" || under === "platform") &&
    !room.foes.some((foe) => overlaps(boxOf(foe), boxOf(body)))
  )
}

/** Puts the others of its swarm beside this one, on the same floor. */
const gather = (room: Room, { kind, homeX, homeY }: Foe, count: number) => {
  const step = foes[kind].width * 1.3
  let left = count
  for (let away = step; away < FARTHEST; away += step) {
    for (const x of [homeX + away, homeX - away]) {
      if (left <= 0) return
      if (!isFree(room, kind, x, homeY)) continue
      room.foes.push(createFoe(kind, nextIdIn(room), x, homeY))
      left -= 1
    }
  }
}

/** Small ones never come alone: wherever one is, there are as many as its kind says. */
export const swarm = (room: Room) => {
  const drawn = room.foes.filter(({ reign }) => !reign)
  const most = drawn.length < room.foes.length ? COURT : Infinity
  for (const foe of drawn) {
    const { swarm: many = 1 }: FoeKind = foes[foe.kind]
    gather(room, foe, Math.min(many - 1, most - room.foes.length))
  }
  room.lostFoes = room.foes.length
}
