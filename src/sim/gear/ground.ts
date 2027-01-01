import { floorUnder } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import { draw, pick } from "@/src/sim/random"
import { isWon } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import { placesIn as placesForThings, thingsIn } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { drawWeapon, isOfWeapon, type Print } from "./arms"
import type { Lying } from "./bag"
import { drawItem } from "./draws"

/*
 * Where blueprints come from. One has to dare for it: it hangs in a treasure room, or a
 * champion or a hall that shuts has it. Each part has one for sure until the family has
 * brought home one that is as fine, and the nearest place has it. After that, only some
 * castles do. Now and then the lord of the part has another one, and the last of all
 * always does.
 */

/** One in so many castles has one in a part whose tier the family knows. */
const KNOWN_ODDS = 2
/** One in so many lords has one as well. */
const LORD_ODDS = 3
/** It can't be taken before it has come down. */
export const PIECE_FALLS = 30
/** Whoever comes this near has it. */
const TAKEN_WITHIN = 62
/** So far from a lectern, both can be seen without one in front of the other. */
const FROM_LECTERN = 3 * CELL

type Place = Readonly<{ x: number; y: number }>

const placesIn = (run: Run, at: number): Place[] => {
  const room = run.rooms[at]
  return placesForThings(room, thingsIn(run, at)).filter(({ x, y }) =>
    room.lecterns.every(
      (lectern) => lectern.y !== y || Math.abs(lectern.x - x) >= FROM_LECTERN,
    ),
  )
}

const lay = (
  run: Run,
  room: number,
  { x, y }: Place,
  item: Print | null = drawItem(run.gear, run.part),
) => {
  if (!item) return
  run.gear.lying.push({ room, x, y, item, age: 0 })
  if (room === run.at) run.events.push({ type: "printLeft", ...item, x, y })
}

/** Whether the family has brought home one that is as fine as those of this part. */
const knowsTier = ({ gear, part }: Run): boolean =>
  Object.values(gear.known ?? {}).some((tier) => tier >= part)

/** Settles where the blueprint of this part is, before anybody comes. */
export const placePieces = (run: Run) => {
  const { gear, castle } = run
  if (!gear.known) return
  const isKnown = knowsTier(run)
  if (isKnown && draw(gear, KNOWN_ODDS) !== 0) return
  const all = castle.rooms.map((_, room) => room)
  const treasures = all.filter(
    (room) =>
      rooms[castle.rooms[room].template].kind === "treasure" &&
      placesIn(run, room).length > 0,
  )
  const guarded = all.filter((room) => {
    const { siege, foes } = run.rooms[room]
    return room !== castle.boss && (siege || foes.some(({ reign }) => reign))
  })
  // Each kind of place is as likely as the others, however many there are of it.
  const kinds = [treasures, guarded].filter(({ length }) => length > 0)
  if (kinds.length === 0) return
  const awayOf = (one: number) => castle.rooms[one].away
  const nearest = Math.min(...kinds.flat().map(awayOf))
  // Until the first is home, it is where one gets to the soonest.
  const room = isKnown
    ? pick(gear, pick(gear, kinds))
    : pick(
        gear,
        kinds.flat().filter((one) => awayOf(one) === nearest),
      )
  if (guarded.includes(room)) gear.due = room
  else lay(run, room, pick(gear, placesIn(run, room)))
}

/** The nearest place on firm ground to where somebody fell. */
const placeNear = (run: Run, x: number, y: number): Place | undefined => {
  const { lying } = run.gear
  const [place] = placesIn(run, run.at)
    .filter((one) =>
      lying.every((other) => other.room !== run.at || other.x !== one.x),
    )
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
  const floor = floorUnder(run.rooms[run.at].grid, x, y)
  return place ?? (floor === null ? undefined : { x, y: floor })
}

/** Has a blueprint come down near here, if there is anything left. Tells whether. */
export const layPiece = (run: Run, room: number, at: Place): boolean => {
  if (!run.gear.known) return false
  const { length } = run.gear.lying
  const place = placeNear(run, at.x, at.y)
  if (place) lay(run, room, place)
  return run.gear.lying.length > length
}

/** Leaves the blueprint of this part where its guards fell, and a lord's where he did. */
const leave = (run: Run) => {
  const { gear, events, at } = run
  if (!gear.known || run.ending === "fallen") return
  const falls = events.filter((one) => one.type === "foeFell")
  const last = falls.at(-1)
  if (!last) return
  if (falls.some(({ kind }) => kindOf(kind).isBoss)) {
    const isOver = run.ending === "won" || run.way?.age === 0
    if (!isOver) return
    if (run.ending || draw(gear, LORD_ODDS) === 0) layPiece(run, at, last)
    return
  }
  if (gear.due !== at || !isWon(run.rooms[at])) return
  gear.due = null
  layPiece(run, at, last)
}

/** Every other blueprint of gear or so has one of a weapon behind it, which comes loose. */
const shakeLoose = (run: Run, { x, y, item }: Lying) => {
  const { gear, heir, levels, part, at } = run
  if (!gear.known || isOfWeapon(item)) return
  const had = gear.prints.filter(isOfWeapon).map(({ weapon }) => weapon)
  const known = [...gear.arms, ...had]
  const print = drawWeapon(gear, { part, hero: heir.hero, levels, known })
  const place = print && placeNear(run, x, y)
  if (place) lay(run, at, place, print)
}

/** The hero has it, for as long as it stands. */
const take = (run: Run, lying: Lying) => {
  const { gear } = run
  const { x, y, item } = lying
  gear.lying = gear.lying.filter((other) => other !== lying)
  gear.prints = [...gear.prints, item]
  run.events.push({ type: "printTaken", x, y, ...item })
  shakeLoose(run, lying)
}

/** Lets blueprints come down, and gives them to whoever comes by. */
export const stepGround = (run: Run) => {
  const { hero, gear, at, ending } = run
  for (const one of gear.lying) {
    if (one.room !== at) continue
    one.age += 1
    if (one.age < PIECE_FALLS || ending === "fallen") continue
    const isNear =
      Math.abs(one.x - hero.x) < TAKEN_WITHIN &&
      hero.y > one.y - 2 * CELL &&
      hero.y - hero.height < one.y
    // Once all is over, nobody has to go and get it.
    if (isNear || ending) take(run, one)
  }
  leave(run)
}
