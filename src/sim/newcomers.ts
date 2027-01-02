import type { Almanac } from "./almanac"
import { boxOf, isClear, overlaps } from "./body"
import { isFree } from "./champions/court"
import { type FoeName, foes } from "./foes"
import type { Foe } from "./foes/foe"
import { isHunter } from "./hunter/hunter"
import { CELL, type Cell, cellAt } from "./grid"
import { type Keeper, pick } from "./random"
import type { Room } from "./state"
import { createFoe, fitsAt, kindOf } from "./stepFoes"

/*
 * Has a castle hold only the foes that the family is ready for, and all those that
 * are new to it now. The pictures of rooms show any foe there is.
 */

const all = (Object.keys(foes) as FoeName[]).filter(
  (name) =>
    !kindOf(name).isBoss && !kindOf(name).byCandle && !isHunter({ kind: name }),
)

const HOLDS: readonly Cell[] = ["solid", "platform"]

/** A foe of this kind at the home of another, if there is room for it. */
export const atHomeOf = (
  room: Room,
  { id, homeX, homeY }: Pick<Foe, "id" | "homeX" | "homeY">,
  name: FoeName,
): Foe | null => {
  if (!fitsAt(name, room.grid, homeX, homeY)) return null
  const other = createFoe(name, id, homeX, homeY)
  return isClear(other, room.grid) && isFree(room, boxOf(other)) ? other : null
}

/** Whether a foe that is in a picture isn't too large for its place there. */
const isRoomFor = ({ grid }: Room, foe: Foe) =>
  isClear(foe, grid) && fitsAt(foe.kind, grid, foe.homeX, foe.homeY)

/** Whether a foe would stand in another that is in the room. */
const isInAnother = (room: Room, foe: Foe) =>
  room.foes.some((one) => one.id !== foe.id && overlaps(boxOf(one), boxOf(foe)))

/** Another foe where this one is. */
export const inPlaceOf = (room: Room, foe: Foe, name: FoeName): Foe | null =>
  // What flies can be over a floor too, but not the other way round.
  kindOf(foe.kind).flies && !kindOf(name).flies
    ? null
    : atHomeOf(room, foe, name)

/** Where who can't fly would stand, if it were under this foe. */
export const under = ({ grid }: Room, { id, homeX, homeY }: Foe) => {
  const column = Math.floor(homeX / CELL)
  let row = Math.round(homeY / CELL)
  while (row < grid.length && !HOLDS.includes(cellAt(grid, column, row))) {
    row += 1
  }
  return { id, homeX, homeY: row * CELL }
}

/** Whether as many of a kind are in the room as there are ever to be. */
const isEnough = (room: Room, name: FoeName) =>
  room.foes.filter(({ kind }) => kind === name).length >=
  (kindOf(name).enough ?? Infinity)

const put = (room: Room, foe: Foe) => {
  room.foes = room.foes.map((one) => (one.id === foe.id ? foe : one))
}

/**
 * Puts foes that are open in the places of those that aren't, or are too large. Where nobody flies, those
 * who do are left out, unless nobody would be there then: others stand under them.
 */
export const replaceClosed = (keeper: Keeper, room: Room, { has }: Almanac) => {
  const open = all.filter((name) => has("foe", name))
  const drawn = room.foes
  for (const foe of room.foes) {
    if (has("foe", foe.kind) && isRoomFor(room, foe)) continue
    const isSame = (name: FoeName) =>
      !!kindOf(name).flies === !!kindOf(foe.kind).flies
    const others = open
      .filter((name) => isSame(name) && !isEnough(room, name))
      .flatMap((name) => inPlaceOf(room, foe, name) ?? [])
    const apart = others.filter((other) => !isInAnother(room, other))
    if (others.length > 0)
      put(room, pick(keeper, apart.length > 0 ? apart : others))
    else room.foes = room.foes.filter((other) => other !== foe)
  }
  if (room.foes.length === 0) {
    for (const foe of drawn) {
      const place = under(room, foe)
      const walkers = open
        .filter((name) => !kindOf(name).flies)
        .flatMap((name) => atHomeOf(room, place, name) ?? [])
      if (walkers.length > 0) room.foes.push(pick(keeper, walkers))
    }
  }
  room.lostFoes = room.foes.length
}

/** Sees to it that all foes that are new are somewhere in the castle. */
export const introduce = (
  keeper: Keeper,
  rooms: readonly Room[],
  { isNew }: Almanac,
) => {
  for (const name of all) {
    if (!isNew("foe", name)) continue
    if (rooms.some((room) => room.foes.some(({ kind }) => kind === name))) {
      continue
    }
    const places = rooms.flatMap((room) =>
      room.foes
        .filter(
          ({ kind, reign }) =>
            !reign && !kindOf(kind).isBoss && !isNew("foe", kind),
        )
        .flatMap((foe) => {
          const other = inPlaceOf(room, foe, name)
          return other ? [{ room, foe: other }] : []
        }),
    )
    if (places.length === 0) continue
    const { room, foe } = pick(keeper, places)
    put(room, foe)
  }
}

/** Leaves only so many foes in a room, from all over it. */
export const thinOut = (room: Room, most: number) => {
  const every = Math.max(1, room.foes.length / most)
  room.foes = room.foes.filter(
    (_, i) => Math.floor(i / every) !== Math.floor((i - 1) / every),
  )
  room.lostFoes = room.foes.length
}
