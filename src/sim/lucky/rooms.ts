import { NO_WAY_BACK } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { hasRoomFor } from "@/src/sim/hunter/flight"
import { holdersOf } from "@/src/sim/hunter/hunter"
import { isBeforeLord, isOpenTo } from "@/src/sim/hunter/roads"
import { rooms as templates } from "@/src/sim/rooms"
import type { Door } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { createFoe, fitsAt, kindOf } from "@/src/sim/stepFoes"
import { ledgesOf } from "@/src/sim/stepFurniture"
import type { Lucky } from "./lucky"
import {
  type Hop,
  isStage,
  type Net,
  netOf,
  pathOut,
  pathTo,
  type Spot,
  type Ways,
  waysFrom,
} from "./ways"

/*
 * Where the lucky one goes: through halls with nothing to them but a few foes, and by
 * ways that a hero can go too.
 */

/** Whether it may be in a room, and run through it. */
export const isFit = (run: Run, room: number): boolean => {
  const { siege, traps } = run.rooms[room]
  const { kind } = templates[run.castle.rooms[room].template]
  if (kind !== "hall" && kind !== "treasure") return false
  // Gates that have yet to fall would shut it in with the hero.
  if (siege && siege.state !== "won") return false
  if (traps.length > 0 || isBeforeLord(run, room)) return false
  return isOpenTo(run, room)
}

/** The ways on feet through a room, as it is now. */
export const netIn = (run: Run, room: number): Net =>
  netOf(run.rooms[room].grid, ledgesOf({ ...run, at: room }))

/** Just inside a door. */
export const inside = ({ side, box }: Door): Spot => {
  const x = (box.left + box.right) / 2
  if (side === "left") return { x: box.right + CELL / 2, y: box.bottom }
  if (side === "right") return { x: box.left - CELL / 2, y: box.bottom }
  return { x, y: side === "bottom" ? box.top - CELL : box.bottom }
}

type Plan = Readonly<{ path: readonly Hop[]; from: Spot; door: number | null }>

/** What others on the way, and a hero that is there sooner, are worth in steps. */
const PER_FOE = 110
const CUT_OFF = 500
const GOES_BACK = 250
const LONGEST = 1100

/** By which door it runs out, if there is a good one. */
export const wayOut = (
  run: Run,
  { room, trail, crowds }: Lucky,
  ways: Ways,
  hero: Spot | null,
): Plan | null => {
  const theirs = hero && waysFrom(ways.net, hero)
  const { doors } = run.rooms[room]
  let best: (Plan & { cost: number }) | null = null
  run.castle.rooms[room].exits.forEach(({ to, by }, door) => {
    if (by === NO_WAY_BACK || !doors[door]) return
    if (to === room || !isFit(run, to)) return
    const others = holdersOf(run.rooms[to]).length
    if (others > 0 && crowds === 0) return
    const way = pathOut(ways, doors[door])
    if (!way || way.steps > LONGEST) return
    // Whoever is to follow it has to be able to come back, too.
    const sooner = theirs && pathOut(theirs, doors[door])
    const isCutOff = sooner && sooner.steps < way.steps
    // It doubles back only if it can slip past the hero.
    const isBack = trail.includes(to)
    if (isBack && (isCutOff || !theirs)) return
    const cost =
      way.steps +
      others * PER_FOE +
      (isCutOff ? CUT_OFF : 0) +
      (isBack ? GOES_BACK : 0)
    if (best && best.cost <= cost) return
    best = { path: way.path, from: ways.net.places[ways.from], door, cost }
  })
  return best
}

/** How long it likes to run through a room that it can't get out of, in steps. */
const LAP = 320

/** Where it runs to as long as no door is open to it: round the hero, and away. */
export const lapRound = (ways: Ways, hero: Spot): Plan => {
  const theirs = waysFrom(ways.net, hero)
  const { places } = ways.net
  let best = { at: ways.from, worth: -Infinity }
  for (const [at, steps] of ways.steps) {
    const lead = (theirs.steps.get(at) ?? 2 * LAP) - steps
    const place = places[at]
    const far = Math.hypot(place.x - hero.x, place.y - hero.y) / CELL
    const worth =
      Math.min(steps, LAP) + Math.min(lead, LAP) * 1.5 + Math.min(far, 14) * 8
    if (worth > best.worth) best = { at, worth }
  }
  return {
    path: pathTo(ways, best.at),
    from: places[ways.from],
    door: null,
  }
}

/** It runs so many steps on before it gives up, if it can. */
const LAST_RUN = 170
const NEAREST = 50

const isByDoor = ({ doors }: Run["rooms"][number], { x, y }: Spot) =>
  doors.some(({ box }) => {
    const aside = Math.max(box.left - x, x - box.right, 0)
    const up = Math.max(box.top - y, y - box.bottom, 0)
    return aside < 3 * CELL && up < 2 * CELL
  })

/** So high over the floor one that flies has its feet, if it has any. */
const FLIES_AT = 1.5 * CELL

/** Where the feet of its kind are when it fights at a place, or null if it can't. */
const fightsAt = (run: Run, { foe, room }: Lucky, at: Spot): Spot | null => {
  const { grid } = run.rooms[room]
  const heights = kindOf(foe.kind).flies ? [FLIES_AT, CELL, 0] : [0]
  for (const up of heights) {
    const spot = { x: at.x, y: at.y - up }
    if (!fitsAt(foe.kind, grid, spot.x, spot.y)) continue
    if (hasRoomFor(grid, { ...foe, ...spot })) return spot
  }
  return null
}

/** Where it turns round and fights: a place with some floor to both sides of it. */
export const lastStand = (
  run: Run,
  lucky: Lucky,
  ways: Ways,
  hero: Spot | null,
): Plan => {
  const room = run.rooms[lucky.room]
  const { places } = ways.net
  const from = places[ways.from]
  let best = { at: ways.from, cost: Infinity }
  for (const [at, steps] of ways.steps) {
    const place = places[at]
    const width = [3, 2, 1, 0].find((cells) => isStage(ways.net, place, cells))
    const far = hero ? Math.hypot(place.x - hero.x, place.y - hero.y) : 0
    const cost =
      Math.abs(steps - LAST_RUN) +
      (steps < NEAREST ? 150 : 0) +
      (3 - (width ?? -3)) * 120 +
      (isByDoor(room, place) ? 300 : 0) -
      Math.min(far, 8 * CELL) / 4
    if (cost >= best.cost || !fightsAt(run, lucky, place)) continue
    best = { at, cost }
  }
  return { path: pathTo(ways, best.at), from, door: null }
}

/** Makes it one of its kind again, that fights where it is now. */
export const standUp = (run: Run, lucky: Lucky) => {
  const { foe, from } = lucky
  const spot = fightsAt(run, lucky, from) ?? from
  const { kind, id, health, facing } = foe
  Object.assign(foe, createFoe(kind, id, spot.x, spot.y), {
    health,
    facing,
    luck: "fights",
    safeSteps: 0,
    y: foe.y,
    wasX: foe.x,
    wasY: foe.y,
  })
}

/** By a door that is far enough from the hero it walks in on that one, by its number. */
export const doorToComeBy = (run: Run): number | null => {
  const { hero, rooms, at } = run
  let best: number | null = null
  let least = Infinity
  run.castle.rooms[at].exits.forEach(({ to, by }, door) => {
    const way = rooms[at].doors[door]
    if (by === NO_WAY_BACK || !way || !isFit(run, to)) return
    const { x, y } = inside(way)
    const far = Math.hypot(x - hero.x, y - hero.y)
    if (far < MEETS.least || far >= least) return
    least = far
    best = door
  })
  return best
}

/** How far from the hero it is as they meet: in sight, and out of reach. */
const MEETS = { least: 7 * CELL, most: 14 * CELL, up: 6 * CELL }

/** Where it struts about as the hero comes in, if this room has such a place. */
export const meetingPlace = (run: Run, net: Net): Spot | null => {
  const { hero } = run
  const ways = waysFrom(net, hero)
  const room = run.rooms[run.at]
  let best: Spot | null = null
  let least = Infinity
  for (const at of ways.steps.keys()) {
    const place = net.places[at]
    const aside = Math.abs(place.x - hero.x)
    const up = Math.abs(place.y - hero.y)
    if (aside < MEETS.least || aside > MEETS.most || up > MEETS.up) continue
    if (!isStage(net, place, 1) || isByDoor(room, place)) continue
    const cost = Math.abs(aside - 10 * CELL) + up
    if (cost >= least) continue
    least = cost
    best = { x: place.x, y: place.y }
  }
  return best
}
