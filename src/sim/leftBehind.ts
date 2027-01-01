import type { Feller } from "./feller"
import type { FoeName } from "./foes"
import { CELL } from "./grid"
import type { Keeper } from "./random"
import { draw } from "./random"
import { PROPS, type PropName } from "./props"
import { nextIdIn } from "./room"
import { type Door, isSameScreen, screenAt } from "./rooms/template"
import { placesIn } from "./stands"
import type { Room } from "./state"
import type { LastCastle } from "./attractions"

/*
 * How a run begins from the second ringer on: with something of the last ringer right on the
 * way into the castle.
 */

/** What there is of those that went before. */
export type Left = Readonly<{
  hasWon: boolean
  /** What the last castle was like. This one is to be another. */
  castle?: LastCastle
  /** The kinds of foes that have felled one of them, the last of all first. */
  grudges?: readonly FoeName[]
  /** Who went last, and what felled that one, if anything did. */
  last?: Readonly<{ name: string; felledBy: Feller | null }>
}>

type Place = Readonly<{ x: number; y: number }>

/** Things are this far from each other. */
const APART = 2 * CELL
const MOST_JARS = 4
/** So far before the hero the first of them is: a jar is broken in passing. */
const FROM_HERO = 4 * CELL
/** A floor may have a step in it. */
const STEPS_UP = 3.5 * CELL

const awayFrom = (a: Place) => (b: Place) => Math.hypot(a.x - b.x, a.y - b.y)

/** The floors on the screen of a door that one walks over on the way to it. */
const placesBefore = (room: Room, { screen }: Door): Place[] => {
  const isInPiece = ({ x, y }: Place) =>
    room.pieces.some(
      (piece) =>
        Math.abs(x - piece.x) < (piece.length / 2 + 1) * CELL &&
        Math.abs(y - piece.y) < CELL,
    )
  const places = placesIn(room).filter(
    (place) =>
      isSameScreen(screenAt(place.x, place.y - 1), screen) && !isInPiece(place),
  )
  const floor = Math.max(...places.map(({ y }) => y))
  return places.filter(({ y }) => y > floor - STEPS_UP)
}

/** Where a ringer sets out further in: across from the way on, to walk through once. */
export const placeAcross = (room: Room, door: Door): Place | undefined => {
  const away = awayFrom({ x: door.box.left, y: door.box.bottom })
  return placesBefore(room, door).sort((a, b) => away(b) - away(a))[0]
}

/** Puts down what the last ringer left, right on the way of the one that sets out. */
export const leaveBehind = (
  keeper: Keeper,
  room: Room,
  hero: Place,
  door: Door,
  { hasWon }: Left,
) => {
  const way = Math.sign(door.box.left - hero.x)
  const places = placesBefore(room, door).filter(
    ({ x }) => (x - hero.x) * way > FROM_HERO,
  )
  const taken: Place[] = [...room.props]
  /** A place for one more thing, as near to the hero as there is one. */
  const next = (): Place | undefined => {
    const place = places
      .filter((one) => taken.every((other) => awayFrom(one)(other) >= APART))
      .sort((a, b) => awayFrom(hero)(a) - awayFrom(hero)(b))[0]
    if (place) taken.push(place)
    return place
  }
  const putDown = (kind: PropName) => {
    const place = next()
    if (!place) return
    const { hits } = PROPS[kind]
    room.props.push({ kind, id: nextIdIn(room), ...place, hits })
  }
  if (hasWon) putDown("chest")
  else {
    const jars = 1 + draw(keeper, MOST_JARS)
    for (let i = 0; i < jars; i += 1) putDown("jar")
  }
}
