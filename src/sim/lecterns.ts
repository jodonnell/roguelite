import { holds } from "./attractions"
import { freshSpell } from "./conjure"
import { canOpen } from "./finds/offers"
import { CELL, cellAt } from "./grid"
import { draw, pick } from "./random"
import { isWon } from "./room"
import { rooms } from "./rooms"
import type { Deed, HeldSpell } from "./spells/spell"
import { isInRoom } from "./stands"
import type { Room, Run } from "./state"
import { isOnThreshold } from "./threshold"

/** A stand with a spell on it, or with nothing, if that was taken. */
export type Lectern = { held: HeldSpell | null; x: number; y: number }

type Place = Readonly<{ x: number; y: number }>

/** One in this many rooms that are won has one, and each treasure room. */
const WON_ODDS = 6
/** So many cells are free over it, and it is this far from the walls. */
const CELLS_OVER = 3
const FROM_WALL = 3
/** How near to it one has to be to read it. */
const READ_WITHIN = 60
/** So far apart from weapons, nobody reads what both of them do at once. */
const FROM_STANDS = 9 * CELL
const OVER_STANDS = 5 * CELL
/** Furniture may move, so it is kept clear of by this. */
const FROM_FURNITURE = 2 * CELL
const OVER_FURNITURE = 4 * CELL

const canStand = (
  { grid, props, pieces, traps, lecterns, stands, siege }: Room,
  column: number,
  row: number,
) => {
  const ground = cellAt(grid, column, row)
  // Platforms at the very bottom are a way out.
  const isHatch = ground === "platform" && row >= grid.length - 2
  if ((ground !== "solid" && ground !== "platform") || isHatch) return false
  for (let up = 1; up <= CELLS_OVER; up += 1) {
    if (cellAt(grid, column, row - up) !== "empty") return false
  }
  // Nor is a gate, which opens again.
  const isGate = siege?.bars.some(
    (bar) => bar.column === column && bar.row === row,
  )
  if (isGate) return false
  // It isn't put on the last cell before an edge or a thorn.
  const isSafe = [column - 1, column + 1].every(
    (beside) =>
      cellAt(grid, beside, row) === ground &&
      cellAt(grid, beside, row - 1) === "empty",
  )
  const x = (column + 0.5) * CELL
  const isApart = stands.every(
    (stand) =>
      Math.abs(stand.x - x) >= FROM_STANDS ||
      Math.abs(stand.y - row * CELL) >= OVER_STANDS,
  )
  const isClear = pieces.every(
    ({ homeX, homeY, length }) =>
      Math.abs(homeX - x) >= (length * CELL) / 2 + FROM_FURNITURE ||
      Math.abs(homeY - row * CELL) >= OVER_FURNITURE,
  )
  // Nobody reads where something may strike at any time.
  const isCalm = traps.every(
    ({ box }) =>
      x + READ_WITHIN <= box.left ||
      x - READ_WITHIN >= box.right ||
      row * CELL <= box.top ||
      (row - CELLS_OVER) * CELL >= box.bottom,
  )
  return (
    isSafe &&
    isCalm &&
    isApart &&
    isClear &&
    ![...props, ...lecterns].some(
      (other) => other.y === row * CELL && Math.abs(other.x - x) < 1.5 * CELL,
    )
  )
}

const placesIn = (room: Room): Place[] =>
  room.grid.flatMap((cells, row) =>
    cells
      .flatMap((_, column) => {
        const isInside =
          column >= FROM_WALL && column < cells.length - FROM_WALL
        return isInside &&
          isInRoom(room, column, row) &&
          canStand(room, column, row)
          ? [{ x: (column + 0.5) * CELL, y: row * CELL }]
          : []
      })
      .filter((place) => !isOnThreshold(room, place)),
  )

/** Puts a spell that hasn't been found yet as near to a place as it can be. */
export const offerSpell = (run: Run, at: number, { x, y }: Place) => {
  const room = run.rooms[at]
  const awayOf = (place: Place) => Math.hypot(place.x - x, place.y - y)
  const [place] = placesIn(room).sort((a, b) => awayOf(a) - awayOf(b))
  if (!place || run.unread.length === 0) return
  const name = pick(run, run.unread)
  run.unread = run.unread.filter((other) => other !== name)
  room.lecterns.push({ held: freshSpell(name), ...place })
  if (at === run.at) say(run, name, "found", place)
}

const say = (run: Run, spell: HeldSpell["name"], deed: Deed, { x, y }: Place) =>
  run.events.push({ type: "spell", spell, deed, x, y, reach: 0 })

/**
 * What a castle has to offer from the start, if it has spells: one in each treasure
 * room, at one side, down on the floor.
 */
export const placeSpells = (run: Run) => {
  if (!holds(run, "spells")) return
  run.castle.rooms.forEach(({ template }, at) => {
    if (rooms[template].kind !== "treasure") return
    const { grid } = run.rooms[at]
    const x = pick(run, [0.16, 0.84]) * grid[0].length * CELL
    offerSpell(run, at, { x, y: grid.length * CELL })
  })
}

/** Now and then, there is one where the last foe of a room fell. */
export const rewardWithSpell = (run: Run) => {
  const { finds, at } = run
  if (!holds(run, "spells")) return
  const room = run.rooms[at]
  const { fallen, lecterns, stands } = room
  const last = fallen.at(-1)
  const hasJustWon =
    isWon(room) && run.events.some(({ type }) => type === "foeFell")
  if (!hasJustWon || !last || run.ending || at === run.castle.boss) return
  // One thing at a time to be read, bought or opened.
  const isSold = finds.seller?.room === at
  const isGiven = finds.bundles.some(({ room }) => room === at)
  if (isSold || isGiven || lecterns.length > 0 || stands.length > 0) return
  if (draw(run, WON_ODDS) === 0) offerSpell(run, run.at, last)
}

/** The lectern that the hero stands before, if there is something on it. */
export const lecternNear = (run: Run): Lectern | undefined => {
  const { hero, rooms: all, at } = run
  // Up opens a bundle first, which is gone after that.
  if (!hero.isGrounded || canOpen(run)) return undefined
  return all[at].lecterns.find(
    ({ held, x, y }) =>
      held && y === hero.y && Math.abs(x - hero.x) < READ_WITHIN,
  )
}

/** Takes the spell there. If it has two, it leaves the one in its hand. */
export const readLectern = (run: Run) => {
  const { hero } = run
  if (hero.takeWait === 0 || hero.move !== "free" || run.ending) return
  const lectern = lecternNear(run)
  if (!lectern?.held) return
  const { held } = lectern
  if (run.pocket) lectern.held = run.spell
  else {
    lectern.held = null
    run.pocket = run.spell
  }
  run.spell = held
  hero.takeWait = 0
  say(run, held.name, "taken", lectern)
}
