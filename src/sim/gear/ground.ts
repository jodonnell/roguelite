import { floorUnder } from "@/src/sim/finds/harm"
import { statsOf } from "@/src/sim/heirs"
import { CELL } from "@/src/sim/grid"
import { roomsIn } from "@/src/sim/parts"
import { draw } from "@/src/sim/random"
import { isWon } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import {
  placesIn as placesForStands,
  standNear,
  thingsIn,
} from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Lying } from "./bag"
import { drawItem } from "./draws"
import { countOf, pieceOf, setOf, SOME, WHOLE, type Worn } from "./index"

/*
 * Where pieces come from. One waits in each treasure room. The last foe of a room
 * leaves one now and then, and surely if there was a champion among them, so that
 * nothing to look at ever comes into a fight. In a castle without gear, only champions
 * and the lord have some.
 */

/** One in so many rooms that are won leaves a piece. Each dry one makes it likelier. */
const WON_ODDS = 3
/** By how many tiers what is guarded better is better. */
const BETTER = { treasure: 0.5, siege: 0.5, champion: 1, lord: 1.5 }
/** One in so many foes leaves a scrap. A lord always does, and more of it. */
const SCRAP_ODDS = 2
const SCRAPS_OF_LORD = 5
/** It can't be taken before it has come down. */
export const PIECE_FALLS = 30
/** How near to it one has to be to take it. */
const TAKEN_WITHIN = 60

/** So far from a lectern, both can be read without standing at both. */
const FROM_LECTERN = 3 * CELL

type Place = Readonly<{ x: number; y: number }>

const placesIn = (run: Run, at: number): Place[] => {
  const room = run.rooms[at]
  return placesForStands(room, thingsIn(run, at)).filter(({ x, y }) =>
    room.lecterns.every(
      (lectern) => lectern.y !== y || Math.abs(lectern.x - x) >= FROM_LECTERN,
    ),
  )
}

const lay = (run: Run, room: number, better: number, { x, y }: Place) => {
  const { gear, castle, part } = run
  const away = roomsIn(part, castle.rooms[room].away)
  const item = drawItem(gear, { away, better })
  if (!item) return
  gear.lying.push({ room, x, y, item, age: 0 })
  if (room === run.at) run.events.push({ type: "pieceLeft", ...item, x, y })
}

/** Puts a piece in each treasure room, before anybody comes. */
export const placePieces = (run: Run) => {
  if (run.gear.isBare) return
  run.castle.rooms.forEach(({ template }, room) => {
    if (rooms[template].kind !== "treasure") return
    const places = placesIn(run, room)
    if (places.length === 0) return
    lay(run, room, BETTER.treasure, places[draw(run.gear, places.length)])
  })
}

/** The nearest place on firm ground to where the last one fell. */
const placeNear = (run: Run, x: number, y: number): Place | undefined => {
  const room = run.rooms[run.at]
  const { lying } = run.gear
  const [place] = placesIn(run, run.at)
    .filter((one) =>
      lying.every((other) => other.room !== run.at || other.x !== one.x),
    )
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
  const floor = floorUnder(room.grid, x, y)
  return place ?? (floor === null ? undefined : { x, y: floor })
}

/** Puts something to wear near here, if there is anything left. Tells whether. */
export const layPiece = (run: Run, room: number, at: Place): boolean => {
  if (run.gear.isBare) return false
  const { length } = run.gear.lying
  const place = placeNear(run, at.x, at.y)
  if (place) lay(run, room, 0, place)
  return run.gear.lying.length > length
}

/** Leaves a piece where the last foe of a room fell, if there is one. */
const leave = (run: Run) => {
  const { gear, events, at } = run
  // The lord has a hoard, and a piece for the family.
  if (gear.isUnknown || at === run.castle.boss) return
  const room = run.rooms[at]
  const last = events.findLast((one) => one.type === "foeFell")
  if (events.some(({ type }) => type === "crownFell")) gear.owed = at
  if (!last || !isWon(room) || run.ending) return
  const isOwed = gear.owed === at
  if (gear.isBare && !isOwed) return
  // Whoever can be called again and again leaves nothing.
  if (last.rank === "copy" && !isOwed) return
  // A weapon has just come out here: one thing at a time.
  const isDry =
    events.some(({ type }) => type === "found") ||
    draw(gear, WON_ODDS) > gear.dry
  if (isDry && !isOwed) {
    gear.dry += 1
    return
  }
  gear.dry = 0
  gear.owed = null
  const place = placeNear(run, last.x, last.y)
  const better =
    (isOwed ? BETTER.champion : 0) + (room.siege ? BETTER.siege : 0)
  if (place) lay(run, at, better, place)
}

/** Picks up what foes leave of themselves. The lord has a piece for the family. */
const gather = (run: Run) => {
  const { gear, events } = run
  if (gear.isUnknown) return
  for (const event of events) {
    if (event.type !== "foeFell" || event.rank === "copy") continue
    const { x, y, kind } = event
    const { isBoss } = kindOf(kind)
    if (!isBoss && draw(gear, SCRAP_ODDS) > 0) continue
    const count = isBoss ? SCRAPS_OF_LORD : 1
    gear.scraps += count
    run.events.push({ type: "scrap", count, x, y })
    const isLast = run.ending === "won" || run.way?.age === 0
    if (!isBoss || !isLast) continue
    const away = roomsIn(run.part, run.castle.rooms[run.at].away)
    const item = drawItem(gear, { away, better: BETTER.lord })
    if (item) gear.spoils.push(item)
  }
}

/** Lets pieces fall, and foes leave what they leave. */
export const stepGround = (run: Run) => {
  for (const one of run.gear.lying) if (one.room === run.at) one.age += 1
  gather(run)
  leave(run)
}

/** The piece that the hero is near enough to take, once nobody is left to fight. */
export const pieceNear = (run: Run): Lying | undefined => {
  const { hero, gear, at, rooms } = run
  if (!hero.isGrounded || !isWon(rooms[at])) return undefined
  const awayOf = ({ x }: Place) => Math.abs(x - hero.x)
  const [piece] = gear.lying
    .filter(
      (one) =>
        one.room === at &&
        one.age >= PIECE_FALLS &&
        Math.abs(one.y - hero.y) < 2 &&
        awayOf(one) < TAKEN_WITHIN,
    )
    .sort((a, b) => awayOf(a) - awayOf(b))
  if (!piece) return undefined
  // Up is for whatever is nearest: a weapon or a spell to be read may be that.
  const lecterns = rooms[at].lecterns.filter(
    ({ held, y }) => held && y === hero.y,
  )
  const others = [standNear(run), ...lecterns]
  const isNearest = others.every(
    (other) => !other || awayOf(other) >= awayOf(piece),
  )
  return isNearest ? piece : undefined
}

/**
 * Puts on other things. What they add to its health the hero has at once, and what
 * they took with them it loses again, so that nobody is healed by dressing.
 */
export const putOn = (run: Run, worn: Worn) => {
  const { hero, heir, levels, weapon, gear, deeds } = run
  const { health } = hero
  const { health: before } = run.stats
  gear.worn = worn
  run.stats = statsOf(heir, levels, weapon, worn, deeds.boons)
  const most = run.stats.health
  hero.health = Math.max(1, Math.min(most, health + most - before))
}

/** Takes the piece there, and leaves the one that was worn in its place. */
export const takePiece = (run: Run) => {
  const { hero, gear } = run
  if (hero.takeWait === 0 || hero.move !== "free" || hero.thrown) return
  const lying = pieceNear(run)
  if (!lying) return
  const { x, y, item } = lying
  const { slot } = pieceOf(item.piece)
  const old = gear.worn[slot]
  putOn(run, { ...gear.worn, [slot]: item })
  if (old) lying.item = old
  else gear.lying = gear.lying.filter((other) => other !== lying)
  hero.takeWait = 0
  run.events.push({ type: "pieceWorn", x, y, ...item })
  const set = setOf(item.piece)
  const count = countOf(gear.worn, set)
  const isMore = !old || setOf(old.piece) !== set
  if (isMore && (count === SOME || count === WHOLE)) {
    run.events.push({ type: "setWoke", x: hero.x, y: hero.y, set, count })
  }
}
