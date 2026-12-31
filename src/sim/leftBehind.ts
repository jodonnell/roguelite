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
import type { WeaponName } from "./weapons"
import type { LastCastle } from "./attractions"

/*
 * How a run begins from the second heir on: next to the way out, and with something of
 * the last heir there. A weapon isn't: that lies where its heir fell, see `stands.ts`.
 */

/** A weapon that somebody of the family had found, and fell with. */
export type Lost = Readonly<{
  weapon: WeaponName
  /** Who it was. */
  of: string
  /** How far that one came: 0 is the start, and 1 the boss. */
  far: number
}>

/** What there is of those that went before. */
export type Left = Readonly<{
  hasWon: boolean
  /** What the last castle was like. This one is to be another. */
  castle?: LastCastle
  /** It waits for a castle that has weapons. */
  lost?: Lost | null
  /** The kinds of foes that have felled one of them, the last of all first. */
  grudges?: readonly FoeName[]
  /** Who went last, and what felled that one, if anything did. */
  last?: Readonly<{ name: string; felledBy: Feller | null }>
}>

type Place = Readonly<{ x: number; y: number }>

/** Things are this far from each other, and from the hero. */
const APART = 2 * CELL
const MOST_JARS = 4

const awayFrom = (a: Place) => (b: Place) => Math.hypot(a.x - b.x, a.y - b.y)

/** The floors on the screen of a door, the nearest first, but not a hatch itself. */
const placesBy = (room: Room, { box, screen }: Door): Place[] => {
  const middle = { x: (box.left + box.right) / 2, y: box.bottom }
  const away = awayFrom(middle)
  const isOverHatch = ({ x }: Place) =>
    room.doors.some(
      (door) =>
        door.side === "bottom" &&
        x > door.box.left - CELL &&
        x < door.box.right + CELL,
    )
  const isInPiece = ({ x, y }: Place) =>
    room.pieces.some(
      (piece) =>
        Math.abs(x - piece.x) < (piece.length / 2 + 1) * CELL &&
        Math.abs(y - piece.y) < CELL,
    )
  return placesIn(room)
    .filter(
      (place) =>
        isSameScreen(screenAt(place.x, place.y - 1), screen) &&
        !isOverHatch(place) &&
        !isInPiece(place),
    )
    .sort((a, b) => away(a) - away(b))
}

/** Where an heir sets out: on the floor that is nearest to the way out. */
export const placeByDoor = (room: Room, door: Door): Place | undefined =>
  placesBy(room, door)[0]

/** Puts down what the last heir left, in the reach of the one that sets out. */
export const leaveBehind = (
  keeper: Keeper,
  room: Room,
  door: Door,
  { hasWon }: Left,
) => {
  const [hero, ...places] = placesBy(room, door)
  if (!hero) return
  const taken: Place[] = [hero, ...room.props]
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
