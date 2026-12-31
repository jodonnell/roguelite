import { type Box, overlaps } from "./body"
import { allFurniture } from "./furniture"
import type { FurnitureKind } from "./furniture/piece"
import { isWon } from "./room"
import { almanacFor } from "./almanac"
import { holds } from "./attractions"
import { CELL, cellAt, type Grid } from "./grid"
import { statsOf } from "./heirs"
import type { Left, Lost } from "./leftBehind"
import { draw, pick } from "./random"
import { rooms } from "./rooms"
import { isSameScreen, type RoomTemplate, screenAt } from "./rooms/template"
import type { Room, Run } from "./state"
import { isOnThreshold } from "./threshold"
import type { WeaponName } from "./weapons"

/** A weapon that stands in the ground, and can be taken. */
export type Stand = {
  /** Null is what the hero itself set out with, and has left there. */
  weapon: WeaponName | null
  x: number
  y: number
  /** Who fell here with it. */
  of?: string
}

type Place = Readonly<{ x: number; y: number }>

/** The second treasure has one as well, once in this many castles. */
const SECOND_ODDS = 2
/** And so has a room that is won. */
const WON_ODDS = 5
/** So many cells are free over it, and it is this far from the walls. */
const CELLS_OVER = 3
const FROM_WALL = 4
/** How near to it one has to be to take it. */
const TAKEN_WITHIN = 60

/** How much room it takes, with the light around it. */
const WIDTH = 1.5 * CELL
const HEIGHT = 2 * CELL

/** All in a room that can be struck or stood on, and so has to be seen. */
export const thingsIn = (run: Run, at: number): Box[] =>
  run.rooms[at].pieces.flatMap((piece) => {
    const kind: FurnitureKind = allFurniture()[piece.kind]
    // As if the hero were there: it may look around in the room that this is.
    const there = { ...run, at }
    return [
      ...(kind.boxes?.(piece, there) ?? []),
      ...(kind.ledges?.(piece, there) ?? []).map(({ left, right, y }) => ({
        left,
        right,
        top: y - CELL / 2,
        bottom: y + CELL,
      })),
    ]
  })

const canStand = (
  { grid, props, stands }: Room,
  things: readonly Box[],
  column: number,
  row: number,
) => {
  const cell = cellAt(grid, column, row)
  if (cell !== "solid" && cell !== "platform") return false
  for (let up = 1; up <= CELLS_OVER; up += 1) {
    if (cellAt(grid, column, row - up) !== "empty") return false
  }
  const x = (column + 0.5) * CELL
  const y = row * CELL
  const place = {
    left: x - WIDTH / 2,
    right: x + WIDTH / 2,
    top: y - HEIGHT,
    bottom: y,
  }
  if (things.some((thing) => overlaps(place, thing))) return false
  return ![...props, ...stands].some(
    (other) => other.y === y && Math.abs(other.x - x) < 1.5 * CELL,
  )
}

/** Not in the doorway beyond a door, where a part of the room isn't there. */
export const isInRoom = ({ screens }: Room, column: number, row: number) =>
  screens.some((screen) =>
    isSameScreen(screen, screenAt(column * CELL, row * CELL)),
  )

/** All floors on which something can be put down, clear of all these things. */
export const placesIn = (room: Room, things: readonly Box[] = []): Place[] =>
  room.grid.flatMap((cells, row) =>
    cells
      .flatMap((_, column) => {
        const isInside =
          column >= FROM_WALL && column < cells.length - FROM_WALL
        return isInside &&
          isInRoom(room, column, row) &&
          canStand(room, things, column, row)
          ? [{ x: (column + 0.5) * CELL, y: row * CELL }]
          : []
      })
      .filter((place) => !isOnThreshold(room, place)),
  )

const middleOf = (grid: Grid): Place => ({
  x: (grid[0].length / 2) * CELL,
  y: grid.length * CELL,
})

/** Puts a weapon that hasn't been found yet as near to a place as it can stand. */
export const offerWeapon = (run: Run, at: number, near?: Place) => {
  const room = run.rooms[at]
  const { x, y } = near ?? middleOf(room.grid)
  const awayOf = (place: Place) => Math.hypot(place.x - x, place.y - y)
  const [place] = placesIn(room, thingsIn(run, at)).sort(
    (a, b) => awayOf(a) - awayOf(b),
  )
  if (!place || run.unfound.length === 0) return
  const { isNew } = almanacFor(run.gone, run.part)
  const fresh = run.unfound.filter((name) => isNew("weapon", name))
  const weapon = pick(run, fresh.length > 0 ? fresh : run.unfound)
  run.unfound = run.unfound.filter((other) => other !== weapon)
  room.stands.push({ weapon, ...place })
  if (at === run.at) run.events.push({ type: "found", ...place })
}

const HALFWAY = 0.5

/**
 * Puts the weapon that an heir fell with about as far from the start as that one came, but
 * no further than halfway to the boss, in a hall where there is a place for it. Most first
 * heirs fall at the boss, and who comes next is to have something of it.
 */
const leaveWeapon = (run: Run, { weapon, of, far }: Lost) => {
  const { rooms: all, boss } = run.castle
  const wanted = Math.min(HALFWAY, far) * all[boss].away
  const [found] = all
    .map(({ template, away }, at) => ({
      template,
      off: Math.abs(away - wanted),
      at,
    }))
    .filter(({ template }) => rooms[template].kind === "hall")
    .sort((a, b) => a.off - b.off)
    .flatMap(({ at }) => {
      const room = run.rooms[at]
      const places = placesIn(room, thingsIn(run, at))
      return places.length > 0 ? [{ room, places }] : []
    })
  if (!found) return
  found.room.stands.push({ weapon, ...pick(run, found.places), of })
}

/** What a castle has to offer from the start, if it has weapons. */
export const placeWeapons = (run: Run, left?: Left) => {
  if (!holds(run, "weapons")) return
  if (left?.lost) leaveWeapon(run, left.lost)
  const { castle } = run
  const all = castle.rooms.map((_, room) => room)
  const templateOf = (room: number): RoomTemplate =>
    rooms[castle.rooms[room].template]
  const sure = all.filter((room) => templateOf(room).hasWeapon)
  for (const room of sure) offerWeapon(run, room)
  const treasures = all.filter((room) => templateOf(room).kind === "treasure")
  if (treasures.length === 0) return
  const first = pick(run, treasures)
  for (const room of treasures) {
    if (room === first || draw(run, SECOND_ODDS) === 0) offerWeapon(run, room)
  }
  for (const { to } of castle.rooms[castle.boss].exits) {
    offerWeapon(run, to)
  }
}

/** Now and then, the last foe of a room leaves a weapon where it fell. */
export const rewardRoom = (run: Run) => {
  if (!holds(run, "weapons")) return
  const room = run.rooms[run.at]
  const { fallen, stands } = room
  const hasJustWon =
    isWon(room) && run.events.some(({ type }) => type === "foeFell")
  const isLords = run.at === run.castle.boss
  if (!hasJustWon || run.ending || isLords || stands.length > 0) return
  if (draw(run, WON_ODDS) === 0) offerWeapon(run, run.at, fallen.at(-1))
}

/** The weapon that the hero is near enough to take. */
export const standNear = ({ hero, rooms: all, at }: Run): Stand | undefined =>
  hero.isGrounded
    ? all[at].stands.find(
        ({ x, y }) => y === hero.y && Math.abs(x - hero.x) < TAKEN_WITHIN,
      )
    : undefined

/** Takes the weapon there, and leaves the one that it had until now. */
export const takeWeapon = (run: Run) => {
  const { hero } = run
  if (hero.takeWait === 0 || hero.move !== "free" || hero.thrown) return
  const stand = standNear(run)
  if (!stand) return
  const { x, y, weapon } = stand
  stand.weapon = run.weapon
  delete stand.of
  run.weapon = weapon
  const { heir, levels, gear, deeds } = run
  run.stats = statsOf(heir, levels, weapon, gear.worn, deeds.boons)
  hero.takeWait = 0
  hero.charge = 0
  hero.streak = 0
  hero.soup = 0
  hero.craft = null
  run.events.push({ type: "take", x, y })
}
