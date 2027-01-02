import { boxOf, createBody, isClear, overlaps } from "./body"
import { type FoeName, foes } from "./foes"
import type { Foe, FoeKind } from "./foes/foe"
import { CELL, cellAt, SCREEN_HEIGHT, SCREEN_WIDTH } from "./grid"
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

/** Whether both would be seen at once. */
const isOnScreenOf = (one: Foe, other: Foe) =>
  Math.abs(one.homeX - other.homeX) < SCREEN_WIDTH &&
  Math.abs(one.homeY - other.homeY) < SCREEN_HEIGHT

/**
 * Small ones never come alone: wherever one is, there are as many as its kind says. One
 * screen has no more than one swarm of a kind: who was drawn there too belongs to it.
 */
export const swarm = (room: Room) => {
  const leaders: Foe[] = []
  room.foes = room.foes.filter((foe) => {
    const { swarm: many = 1 }: FoeKind = foes[foe.kind]
    if (foe.reign || many === 1) return true
    const isIn = leaders.some(
      (one) => one.kind === foe.kind && isOnScreenOf(one, foe),
    )
    if (!isIn) leaders.push(foe)
    return !isIn
  })
  const most = room.foes.some(({ reign }) => reign) ? COURT : Infinity
  for (const leader of leaders) {
    const { swarm: many = 1 }: FoeKind = foes[leader.kind]
    gather(room, leader, Math.min(many - 1, most - room.foes.length))
  }
  room.lostFoes = room.foes.length
}
