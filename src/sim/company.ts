import { almanacFor } from "./almanac"
import { type Box, boxOf, createBody, isClear, overlaps } from "./body"
import { foes, type FoeName } from "./foes"
import type { Foe, FoeKind } from "./foes/foe"
import { byBoldness } from "./climb"
import { isPlugged } from "./furniture/plug"
import { CELL, cellAt } from "./grid"
import { LAST_PART } from "./parts"
import { draw, type Keeper, pick } from "./random"
import { nextIdIn } from "./room"
import type { Plan } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, fitsAt, kindOf, standsIn } from "./stepFoes"
import { isOnThreshold } from "./threshold"

/*
 * The further a room is from the start, the more foes are in it than its picture
 * shows, and the more gold they have. Those that come along go well with one that
 * is there, and stand near it: who goes with whom is in the files of the foes.
 */

/** The first rooms are as they are drawn. */
const AS_DRAWN = 1
/**
 * No more come along than so many for each heir that has gone. In the first part it
 * is one more for every other heir, so that what was bought since is felt.
 */
const FOR_EACH_GONE = { first: 0.5, further: 3 }
/** So many come along in the first room after those, and in the last one. */
const COMPANY = { least: 3, most: 7 }
/**
 * In the last part nearly all are large, and so no more of these are in a room than one, and
 * so many for each of its screens: each is to be seen as it attacks.
 */
const LARGE = { width: 2 * CELL, perScreen: 2 }
/** Further in those who are there are stronger, and there are fewer of them. */
const COMPANY_FURTHER = { least: 4, most: 9 }
/** There are many fights in a castle, and so there is a little less in each. */
const RICHES = 0.85
/** How much more gold there is with each room, and in each part further in: that tempts. */
const RICHER = 0.03
const RICHER_PART = 0.17
/** And as there are fewer foes further in than in the first part, each has more. */
const RICHER_FURTHER = 1.2

/** So many columns away from the one it goes with. */
const NEAREST = 2
const FARTHEST = 6
/** What flies may be so many rows higher. */
const HIGHER = 3
/** So far from every door, and from the other foes. */
const CLEAR_OF_DOORS = 3 * CELL
/** And so much farther over a door in the floor, as one leaps in there. */
const LEAPS_IN = 3 * CELL
const CLEAR_OF_FOES = CELL / 2

/** Two large ones that take turns anyway are no nearer to each other than this. */
const FROM_ITS_LIKE = 14 * CELL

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

/** Whether a large one of this kind is so near that it would only stand in the way. */
const hasItsLikeNear = ({ foes: all }: Room, name: FoeName, at: Place) =>
  !!kindOf(name).oneAtATime &&
  all.some(
    ({ kind, x, y }) =>
      kind === name && Math.hypot(x - at.x, y - at.y) < FROM_ITS_LIKE,
  )

const isInAnyone = ({ foes: all }: Room, foe: Foe) =>
  all.some((one) => standsIn(one, foe))

/** Whether this one may be where it is, in the place of the one that it stands in for. */
export const hasPlace = (room: Room, foe: Foe, instead: Foe): boolean => {
  const others = { ...room, foes: room.foes.filter((one) => one !== instead) }
  return !hasItsLikeNear(others, foe.kind, foe) && !isInAnyone(others, foe)
}

/** The row of the floor under a place, as a flier has none of its own. */
const floorUnder = (room: Room, column: number, from: number) => {
  let row = from
  while (row < room.grid.length && !isHeld(room, column, row)) row += 1
  return row
}

/** Where on the same floor as a friend, or in the air around it, one can be. */
const placesNear = (
  { room, doors }: { room: Room; doors: readonly Box[] },
  friend: Foe,
  { width, height, flies }: FoeKind,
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
    if (isPlugged(room, box)) return
    const isAtDoor = doors.some((door) =>
      overlaps(widen(box, CLEAR_OF_DOORS), door),
    )
    const isTaken = room.foes.some((foe) =>
      overlaps(widen(box, CLEAR_OF_FOES), boxOf(foe)),
    )
    if (!isAtDoor && !isTaken && !isOnThreshold(room, place)) places.push(place)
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
  if (part > 0) room.riches *= RICHER_FURTHER
  const drawn = room.foes.filter(
    ({ kind }) => (kindOf(kind).goesWith ?? []).length > 0,
  )
  if (isCrowded || drawn.length === 0) return
  const doors = plan.doors.map(({ side, box }) =>
    side === "bottom" ? { ...box, top: box.top - LEAPS_IN } : box,
  )
  const { least, most } = part === 0 ? COMPANY : COMPANY_FURTHER
  // There, each room has its cast, and nobody else comes along: see `casting.ts`.
  const cast = new Set(room.foes.map(({ kind }) => kind))
  // The first heirs meet few at once.
  const bold =
    away > AS_DRAWN ? Math.round(byBoldness(room.boldness, least, most)) : 0
  const { first: slowly, further } = FOR_EACH_GONE
  const allowed =
    part === 0 ? Math.ceil(slowly * gone) : further * (gone + part)
  const count = Math.min(allowed, bold) + more
  const isLarge = (name: FoeName) => kindOf(name).width >= LARGE.width
  const isFull = () =>
    part === LAST_PART &&
    room.foes.filter(({ kind }) => isLarge(kind)).length >
      LARGE.perScreen * room.screens.length
  for (let i = 0; i < count; i += 1) {
    const friend = pick(keeper, drawn)
    const { goesWith = [], bestWith = [] } = kindOf(friend.kind)
    const isEnough = (name: FoeName) =>
      room.foes.filter(({ kind }) => kind === name).length >=
      ((foes[name] as FoeKind).enough ?? Infinity)
    const fits = (name: FoeName) =>
      (part === 0 || cast.has(name)) &&
      !isEnough(name) &&
      (!isFull() || !isLarge(name))
    const names = goesWith.filter((name) => has("foe", name) && fits(name))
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
        (at) =>
          fitsAt(name, room.grid, at.x, at.y) &&
          !hasItsLikeNear(room, name, at) &&
          !isInAnyone(room, createFoe(name, 0, at.x, at.y)),
      )
      if (places.length === 0) continue
      const { x, y } = pick(keeper, places)
      room.foes.push(createFoe(name, nextIdIn(room), x, y))
      break
    }
  }
  room.lostFoes = room.foes.length
}
