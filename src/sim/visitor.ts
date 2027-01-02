import { boxOf, createBody, isClear, overlaps } from "./body"
import type { Box } from "./body"
import type { Castle } from "./castle"
import { type FoeName, foes } from "./foes"
import type { FoeKind } from "./foes/foe"
import { CELL, cellAt } from "./grid"
import { hasFoe, parts } from "./parts"
import { PROPS } from "./props"
import { type Keeper, shuffled } from "./random"
import { nextIdIn } from "./room"
import { rooms } from "./rooms"
import type { Plan, RoomTemplate } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, fitsAt, kindOf } from "./stepFoes"
import { isOnThreshold } from "./threshold"

/*
 * From the seventh run on, somebody from the next part of the castle is on a visit in this
 * one: alone in a room, with its trunk beside it. So there is always somebody new to meet,
 * however long the lord of this part holds the way on.
 */

/** So many heirs have gone before the first one that meets a visitor. */
export const FIRST_VISIT = 6

/** Who of a part goes on visits: one that is enough by itself. */
export const visitorsFor = (part: number): readonly FoeName[] => {
  const names = parts[part + 1]?.foes ?? []
  const pieces = names.map((name) => kindOf(name).splitsInto?.kind)
  return names.filter((name) => {
    const { swarm, helps } = kindOf(name)
    return !hasFoe(part, name) && !swarm && !helps && !pieces.includes(name)
  })
}

/** What these are like in the mean, but for the tiny ones. */
const usualOf = (names: readonly FoeName[]) => {
  const all = names
    .map((name): FoeKind => foes[name])
    .filter(({ swarm, helps }) => !swarm && !helps)
  const mean = (key: "health" | "touch") =>
    all.reduce((sum, one) => sum + one[key], 0) / all.length
  return { harm: mean("touch"), toughness: mean("health") }
}

/** It is as tough as those who live where it visits, and not as those at its home. */
const easeIn = (part: number) => {
  const [here, home] = [
    usualOf(parts[part].foes ?? []),
    usualOf(visitorsFor(part)),
  ]
  return {
    harm: here.harm / home.harm,
    toughness: here.toughness / home.toughness,
  }
}

type Place = Readonly<{ x: number; y: number }>

/** So many cells from a door it stands at least, so that one sees it before it is near. */
const CLEAR_OF_DOORS = 5 * CELL
/** It has so much floor on each side, beside what it stands on itself, in cells. */
const LEAST_ROOM = 3
const MOST_ROOM = 9
/** Who flies is so high over the floor. */
const FLIES_AT = 3 * CELL
/** From its side to the middle of its trunk. */
const TO_TRUNK = 84

const isHeld = ({ grid }: Room, { x, y }: Place) => {
  const under = cellAt(grid, Math.floor(x / CELL), Math.floor(y / CELL))
  return under === "solid" || under === "platform"
}

/** How many cells one can go this way on the same floor, as high as it is. */
const floorFrom = (room: Room, { x, y }: Place, way: number, high: number) => {
  let far = 0
  while (far < MOST_ROOM) {
    const next = { x: x + way * (far + 1) * CELL, y }
    const body = createBody(next.x, y, CELL - 2, high)
    if (!isHeld(room, next) || !isClear(body, room.grid)) break
    far += 1
  }
  return far
}

const widen = ({ left, right, top, bottom }: Box, by: number): Box => ({
  left: left - by,
  right: right + by,
  top: top - by,
  bottom: bottom + by,
})

/** Where there is the most room for one of this kind, and its trunk, if there is enough. */
const placeFor = (
  room: Room,
  { doors }: Pick<Plan, "doors">,
  name: FoeName,
): { foe: Place; trunk: Place } | null => {
  const { width, height, flies } = kindOf(name)
  const up = flies ? FLIES_AT : 0
  const need = Math.ceil(width / 2 / CELL) + LEAST_ROOM
  const aside = width / 2 + TO_TRUNK
  const isFree = (box: Box) =>
    doors.every((door) => !overlaps(widen(box, CLEAR_OF_DOORS), door.box))
  const { width: wide, height: high } = PROPS.trunk
  const isTaken = ({ x, y }: Place) =>
    [...room.props, ...room.pieces].some(
      (one) => Math.abs(one.x - x) < wide && Math.abs(one.y - y) < 2 * high,
    )
  let best: { foe: Place; trunk: Place } | null = null
  let most = need - 1
  for (let row = 1; row < room.grid.length; row += 1) {
    for (let column = 1; column < room.grid[0].length - 1; column += 1) {
      const floor = { x: (column + 0.5) * CELL, y: row * CELL }
      const foe = { x: floor.x, y: floor.y - up }
      const body = createBody(foe.x, foe.y, width, height)
      if (!isHeld(room, floor) || !isClear(body, room.grid)) continue
      if (!isFree(boxOf(body)) || isOnThreshold(room, floor)) continue
      if (!fitsAt(name, room.grid, foe.x, foe.y)) continue
      const space = Math.min(
        floorFrom(room, floor, -1, height + up),
        floorFrom(room, floor, 1, height + up),
      )
      if (space <= most) continue
      const trunk = [1, -1]
        .map((way) => ({ x: floor.x + way * aside, y: floor.y }))
        .find((one) => !isTaken(one) && !isOnThreshold(room, one))
      if (!trunk) continue
      best = { foe, trunk }
      most = space
    }
  }
  return best
}

/** Gives one of the smaller halls to somebody from the next part, and to nobody else. */
export const inviteOne = (
  keeper: Keeper,
  { rooms: places }: Pick<Castle, "rooms">,
  built: readonly Room[],
  plans: readonly Pick<Plan, "doors">[],
  {
    part,
    gone,
    isNew,
  }: Readonly<{
    part: number
    gone: number
    isNew: (name: FoeName) => boolean
  }>,
) => {
  const names = visitorsFor(part)
  if (gone < FIRST_VISIT || names.length === 0) return
  const isOnlyThere = (name: FoeName) =>
    built.filter((room) => room.foes.some(({ kind }) => kind === name))
      .length === 1
  const halls = built.flatMap((room, i) => {
    const template: RoomTemplate = rooms[places[i].template]
    const isFree =
      template.kind === "hall" &&
      !template.sleeps &&
      // What is locked in with waves has a reward of its own.
      (!room.siege?.gates.length || room.siege.isGuard) &&
      // Whoever wears a crown stays, and so does who is new and nowhere else.
      room.foes.every(
        ({ kind, reign }) => !reign && !(isNew(kind) && isOnlyThere(kind)),
      )
    return isFree ? [i] : []
  })
  // Nobody has to look for it in a large one. It takes the place of a second group only if
  // there is no other, and guards a way only as a last choice.
  const isShut = (i: number) => Number(!!built[i].siege?.gates.length)
  const costs = (i: number) => (isShut(i) ? 2 : Number(!!built[i].siege))
  const inOrder = shuffled(keeper, halls).sort(
    (a, b) =>
      costs(a) - costs(b) || built[a].screens.length - built[b].screens.length,
  )
  const turn = (gone - FIRST_VISIT) % names.length
  for (const name of [...names.slice(turn), ...names.slice(0, turn)]) {
    for (const i of inOrder) {
      const room = built[i]
      const place = placeFor(room, plans[i], name)
      if (!place) continue
      const { foe, trunk } = place
      const id = nextIdIn(room)
      room.foes = [createFoe(name, id, foe.x, foe.y)]
      const { hits } = PROPS.trunk
      room.props.push({ kind: "trunk", id: id + 1, ...trunk, hits })
      room.lostFoes = 1
      if (isShut(i) && room.siege)
        Object.assign(room.siege, { waves: [], count: 1 })
      else room.siege = null
      room.visitor = { kind: name, ...easeIn(part) }
      return
    }
  }
}
