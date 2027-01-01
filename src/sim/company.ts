import { almanacFor } from "./almanac"
import { type Box, boxOf, createBody, isClear, overlaps } from "./body"
import { foes, type FoeName } from "./foes"
import type { Foe, FoeKind } from "./foes/foe"
import { byBoldness } from "./climb"
import { CELL, cellAt } from "./grid"
import { draw, type Keeper, pick } from "./random"
import { nextIdIn } from "./room"
import type { Plan } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, fitsAt, kindOf } from "./stepFoes"
import { isOnThreshold } from "./threshold"

/*
 * The further a room is from the start, the more foes are in it than its picture
 * shows, and the more gold they have. Those that come along go well with one that
 * is there, and stand near it: who goes with whom is in the files of the foes.
 */

/** The first rooms are as they are drawn. */
const AS_DRAWN = 1
/**
 * No more come along to a room than so many in the first part, and so many more for each
 * part further in. It is the same in each castle: nobody is punished for having fallen. But
 * in the very first castle, which teaches, nobody comes along.
 */
const MOST_ALONG = { first: 1, further: 3 }
/** So many come along in the first room after those, and in the last one. */
const COMPANY = { least: 3, most: 7 }
/** There are many fights in a castle, and so there is a little less in each. */
const RICHES = 0.85
/** How much more gold there is with each room, and in each part further in: that tempts. */
const RICHER = 0.03
const RICHER_PART = 0.17

/** So many columns away from the one it goes with. */
const NEAREST = 2
const FARTHEST = 6
/** A ledge over the others is so many rows up, which a plain jump gets to, and may be farther off. */
const LEDGE = { rows: [2, 3], farthest: 9 } as const
/** What flies may be so many rows higher. */
const HIGHER = 3
/** So far from every door, and from the other foes. */
const CLEAR_OF_DOORS = 3 * CELL
const CLEAR_OF_FOES = CELL / 2

type Place = Readonly<{ x: number; y: number }>

const widen = ({ left, right, top, bottom }: Box, by: number): Box => ({
  left: left - by,
  right: right + by,
  top: top - by,
  bottom: bottom + by,
})

const isHeld = ({ grid }: Room, column: number, row: number) => {
  const under = cellAt(grid, column, row + 1)
  return under === "solid" || under === "platform"
}

/** Whether there is air for a foe as wide as three cells and as high as two. */
const hasAir = ({ grid }: Room, column: number, row: number) =>
  [-1, 0, 1].every((aside) =>
    [0, 1].every((up) => cellAt(grid, column + aside, row - up) === "empty"),
  )

/** Whether a hero can get to whoever stands here, which takes more air than most foes do. */
const hasHeadroom = ({ grid }: Room, column: number, row: number) =>
  [-1, 0, 1].every((aside) => cellAt(grid, column + aside, row - 2) !== "solid")

/** The row of the floor under a place, as a flier has none of its own. */
const floorUnder = (room: Room, column: number, from: number) => {
  let row = from
  while (row < room.grid.length && !isHeld(room, column, row)) row += 1
  return row
}

/** The ledges over the floor that a friend walks on, from which others are spat at. */
const ledgesOver = (room: Room, friend: Foe) => {
  const column = Math.floor(friend.x / CELL)
  const floor = floorUnder(room, column, Math.floor((friend.y - 1) / CELL))
  return [1, -1].flatMap((way) => {
    const ledges: { at: number; on: number }[] = []
    for (let aside = NEAREST; aside <= LEDGE.farthest; aside += 1) {
      const at = column + way * aside
      if (!hasAir(room, at, floor) || !isHeld(room, at, floor)) break
      for (const up of LEDGE.rows) {
        const on = floor - up
        if (
          isHeld(room, at, on) &&
          hasAir(room, at, on) &&
          hasHeadroom(room, at, on)
        )
          ledges.push({ at, on })
      }
    }
    return ledges
  })
}

/** Where on the same floor as a friend, or in the air around it, one can be. */
const placesNear = (
  { room, doors }: { room: Room; doors: readonly Box[] },
  friend: Foe,
  { width, height, flies, perches }: FoeKind,
): Place[] => {
  const column = Math.floor(friend.x / CELL)
  const row = Math.floor((friend.y - 1) / CELL)
  const places: Place[] = []
  const add = (at: number, on: number) => {
    const place = { x: (at + 0.5) * CELL, y: (on + 1) * CELL }
    // Through an open door one sees on as if the room did.
    if (at < 0 || at >= room.grid[0].length) return
    const body = createBody(place.x, place.y, width, height)
    if (!isClear(body, room.grid)) return
    const box = boxOf(body)
    const isAtDoor = doors.some((door) =>
      overlaps(widen(box, CLEAR_OF_DOORS), door),
    )
    const isTaken = room.foes.some((foe) =>
      overlaps(widen(box, CLEAR_OF_FOES), boxOf(foe)),
    )
    if (!isAtDoor && !isTaken && !isOnThreshold(room, place)) places.push(place)
  }
  if (perches) {
    for (const { at, on } of ledgesOver(room, friend)) add(at, on)
    if (places.length > 0) return places
  }
  for (const way of [1, -1]) {
    const floor = floorUnder(room, column, row)
    for (let aside = 1; aside <= FARTHEST; aside += 1) {
      const at = column + way * aside
      if (flies) {
        for (let up = 0; up <= HIGHER; up += 1) {
          if (aside >= NEAREST && hasAir(room, at, row - up)) add(at, row - up)
        }
        continue
      }
      // It has walked there, so there is no gap and no wall between them.
      if (!hasAir(room, at, floor) || !isHeld(room, at, floor)) break
      if (!hasHeadroom(room, at, floor)) continue
      if (aside >= NEAREST) add(at, floor)
    }
  }
  return places
}

/**
 * Lets others come along with the foes of a room that is this far away, and so many
 * more in a castle that is full. If it is crowded, as rooms with traps are, it only
 * gets richer.
 */
export const addCompany = (
  keeper: Keeper,
  room: Room,
  plan: Plan,
  {
    away,
    gone,
    isCrowded,
    more = 0,
    part = 0,
  }: Readonly<{
    away: number
    gone: number
    isCrowded: boolean
    more?: number
    part?: number
  }>,
) => {
  const { has } = almanacFor(gone, part)
  room.riches =
    RICHES + RICHER * Math.max(0, away - AS_DRAWN) + RICHER_PART * part
  const drawn = room.foes.filter(
    ({ kind }) => (kindOf(kind).goesWith ?? []).length > 0,
  )
  if (isCrowded || drawn.length === 0) return
  const doors = plan.doors.map(({ box }) => box)
  const { least, most } = COMPANY
  const bold =
    away > AS_DRAWN ? Math.round(byBoldness(room.boldness, least, most)) : 0
  const { first, further } = MOST_ALONG
  const isLesson = part === 0 && gone === 0
  const allowed = isLesson ? 0 : part === 0 ? first : further * part
  const count = Math.min(allowed, bold) + more
  for (let i = 0; i < count; i += 1) {
    const friend = pick(keeper, drawn)
    const { goesWith = [], bestWith = [] } = kindOf(friend.kind)
    const names = goesWith.filter((name) => has("foe", name))
    if (names.length === 0) continue
    const first = draw(keeper, names.length)
    const inTurn = names.map((_, n) => names[(first + n) % names.length])
    // Two that are more than twice one come first.
    const isPaired = room.foes.some(({ kind }) => bestWith.includes(kind))
    const isBest = (name: FoeName) => !isPaired && bestWith.includes(name)
    const best = inTurn.filter(isBest)
    const others = inTurn.filter((name) => !isBest(name))
    // If there is no place for the one, there may be for another.
    for (const name of [...best, ...others]) {
      const places = placesNear({ room, doors }, friend, foes[name]).filter(
        ({ x, y }) => fitsAt(name, room.grid, x, y),
      )
      if (places.length === 0) continue
      const { x, y } = pick(keeper, places)
      room.foes.push(createFoe(name, nextIdIn(room), x, y))
      break
    }
  }
  room.lostFoes = room.foes.length
}
