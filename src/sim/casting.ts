import type { Almanac } from "./almanac"
import type { Castle } from "./castle"
import { foes, type FoeName } from "./foes"
import type { Foe, FoeKind } from "./foes/foe"
import { hasPlace } from "./company"
import { CELL, cellAt } from "./grid"
import { atHomeOf, inPlaceOf, thinOut, under } from "./newcomers"
import { type Keeper, pick } from "./random"
import { rooms } from "./rooms"
import type { Room } from "./state"

/*
 * Each picture of a room has nearly one of every kind in it that lives in its part. Shown as
 * they are, all fights of a part are the same one. So behind the first part each room has a
 * cast of a few kinds, who take the places of all others, and the next has those that
 * one has met least.
 */

/** So many kinds are in a room, and so many where there are but few places. */
const CAST = 3
const SMALL_CAST = 2
/** With fewer places than this it is a small one. */
const PLACES_FOR_ALL = 3
/** In the first rooms one gets to know them, so there are no more than so many. */
const MOST_AT_FIRST = 4
/** So many screens from the start the first rooms are. */
const FIRST = 1
/** Who has less health than this is so tiny that many of them stand for one. */
const TINY = 8
const SWARM_COUNTS = 3
/** One that walks stands in for one that flies if the floor is no lower than this. */
const FAR_UNDER = 6 * CELL

const names = Object.keys(foes) as FoeName[]
const kindOf = (name: FoeName): FoeKind => foes[name]
const flies = (name: FoeName) => !!kindOf(name).flies
const isTiny = (name: FoeName) =>
  (kindOf(name).swarm ?? 1) > 1 || kindOf(name).health < TINY
/** What hangs from a place of its own stays there, and comes nowhere else. */
const hangs = (name: FoeName) => name === "moonbob"

const areFriends = (one: FoeName, other: FoeName) =>
  !!kindOf(one).goesWith?.includes(other) ||
  !!kindOf(other).goesWith?.includes(one)

/** All groups of so many of these, whoever is the first. */
const groupsOf = (
  all: readonly FoeName[],
  many: number,
): readonly (readonly FoeName[])[] =>
  many === 0
    ? [[]]
    : all.flatMap((name, i) =>
        groupsOf(all.slice(i + 1), many - 1).map((rest) => [name, ...rest]),
      )

const isCompany = (group: readonly FoeName[]) =>
  group.every(
    (one) =>
      group.some((other) => other !== one && areFriends(one, other)) &&
      !group.some((other) => kindOf(one).apartFrom?.includes(other)),
  )

/** Another on the floor under one that flies, if that is near and harms nobody. */
const underIt = (room: Room, foe: Foe, name: FoeName): Foe | null => {
  const place = under(room, foe)
  const column = Math.floor(place.homeX / CELL)
  const row = place.homeY / CELL
  const isFar = place.homeY - foe.homeY > FAR_UNDER
  if (isFar || cellAt(room.grid, column, row - 1) === "spikes") return null
  return atHomeOf(room, place, name)
}

/** One of the cast where this one is: on a floor rather one that walks. */
const standInFor = (
  room: Room,
  foe: Foe,
  cast: readonly FoeName[],
): Foe | undefined => {
  // One of the tiny ones is as good as a few, as it brings its swarm.
  const countOf = (name: FoeName) =>
    room.foes.filter(({ kind }) => kind === name).length *
    (isTiny(name) ? SWARM_COUNTS : 1)
  const isLike = (name: FoeName) => flies(name) === flies(foe.kind)
  const inTurn = cast.toSorted(
    (a, b) => Number(isLike(b)) - Number(isLike(a)) || countOf(a) - countOf(b),
  )
  return inTurn
    .flatMap(
      (name) =>
        (flies(foe.kind) && !flies(name)
          ? underIt(room, foe, name)
          : inPlaceOf(room, foe, name)) ?? [],
    )
    .find(
      (other) =>
        countOf(other.kind) < (kindOf(other.kind).enough ?? Infinity) &&
        hasPlace(room, other, foe),
    )
}

/** Gives the places of those that aren't in the cast to those that are. */
const recast = (room: Room, cast: readonly FoeName[]) => {
  const isIn = ({ kind }: Foe) => cast.includes(kind) || hangs(kind)
  const replaced = new Set<FoeName>()
  for (const foe of room.foes.filter((one) => !isIn(one))) {
    // Of several tiny ones, only the first is worth somebody larger.
    const isOneOfMany = isTiny(foe.kind) && replaced.has(foe.kind)
    const other = isOneOfMany ? undefined : standInFor(room, foe, cast)
    replaced.add(foe.kind)
    room.foes = room.foes.flatMap((one) =>
      one.id === foe.id ? (other ?? []) : one,
    )
  }
  room.lostFoes = room.foes.length
}

/** Gives each room of a castle that holds foes a cast of its own. */
export const castRooms = (
  keeper: Keeper,
  { rooms: places, start, boss, lodger }: Castle,
  built: readonly Room[],
  { has }: Almanac,
) => {
  const open = names.filter(
    (name) => kindOf(name).goesWith && !hangs(name) && has("foe", name),
  )
  const met = new Map<FoeName, number>()
  const fights = built
    .map((room, i) => ({ room, ...places[i], i }))
    .filter(
      ({ i, template, room }) =>
        ![start, boss, lodger].includes(i) &&
        rooms[template].kind !== "trap" &&
        room.foes.length > 0,
    )
    .toSorted((a, b) => a.away - b.away)
  for (const { room, away } of fights) {
    const inTheAir = room.foes.filter((foe) => flies(foe.kind))
    /** Whether none of their places is left empty. */
    const fillsAir = (group: readonly FoeName[]) =>
      group.some(flies) ||
      inTheAir.every((foe) => group.some((name) => underIt(room, foe, name)))
    const canStandIn = (name: FoeName) =>
      room.foes.some(
        (foe) =>
          foe.kind === name ||
          (flies(foe.kind) && !flies(name)
            ? underIt(room, foe, name)
            : inPlaceOf(room, foe, name)),
      )
    const here = open.filter(canStandIn)
    const many = room.foes.length < PLACES_FOR_ALL ? SMALL_CAST : CAST
    const groups = groupsOf(here, many).filter(
      (group) =>
        isCompany(group) &&
        group.some((name) => !flies(name)) &&
        fillsAir(group),
    )
    if (groups.length === 0) continue
    const oftenOf = (group: readonly FoeName[]) =>
      group.reduce((sum, name) => sum + (met.get(name) ?? 0), 0)
    const least = Math.min(...groups.map(oftenOf))
    recast(
      room,
      pick(
        keeper,
        groups.filter((one) => oftenOf(one) === least),
      ),
    )
    if (away <= FIRST) thinOut(room, MOST_AT_FIRST)
    for (const kind of new Set(room.foes.map((foe) => foe.kind)))
      met.set(kind, (met.get(kind) ?? 0) + 1)
  }
}
