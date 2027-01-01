import { CELL, cellAt } from "@/src/sim/grid"
import type { FoeName } from "@/src/sim/foes"
import { waysHomeOf } from "@/src/sim/homeward"
import { hunterOf } from "@/src/sim/hunter/hunter"
import { doorsFrom, isBeforeLord, isOpenTo } from "@/src/sim/hunter/roads"
import { pick } from "@/src/sim/random"
import { rooms as templates } from "@/src/sim/rooms"
import { spotsIn } from "@/src/sim/secrets/places"
import { floorsIn } from "@/src/sim/siege"
import { createFoe, fitsAt, kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { type Fun, say, tell } from "./fun"

/*
 * The teapot that tells. It is worth a lot at home, and whistles as long as somebody
 * carries it. All who hear it come, and the hunter does too. A hit knocks it out of the
 * hands, and then it is silent: one may leave it there, or take it up once more.
 */

export type Teapot = {
  room: number
  x: number
  y: number
  vy: number
  worth: number
  isCarried: boolean
  /** For so long it has been carried in this room. */
  steps: number
  /** How healthy the hero was a step ago: whoever is hit lets go of it. */
  health: number
  /** How many came, as each has a number of its own. */
  came: number
}

const WORTH = 400
const FROM_BASKET = 2
const WITHIN = 70
const WHISTLES_EVERY = 75
/** The first come soon after the hero is in a room, and then one more every now and then. */
const FIRST_COME = 70
const ONE_MORE_EVERY = 60 * 6
const COME_AT_ONCE = 2
/** Nobody else comes where so many are about already, whoever they are. */
const MOST = 4
const IDS = 7700
/** So far from the hero they come in. */
const COMES = { near: 7 * CELL, far: 17 * CELL }
const FALLS = 0.9
const FALLS_AT_MOST = 18

const SPRINGS = -9

const isFit = (run: Run, room: number) =>
  isOpenTo(run, room) &&
  templates[run.castle.rooms[room].template].kind !== "trap"

/** The best are far from a basket, where nobody is shut in and no lord is near. */
const missOf = (run: Run, room: number, fromBasket: number) =>
  Math.max(0, FROM_BASKET - fromBasket) * 4 +
  (run.rooms[room].siege ? 2 : 0) +
  (isBeforeLord(run, room) ? 1 : 0)

export const placeTeapot = (run: Run, fun: Fun) => {
  const baskets = waysHomeOf(run).map(({ room }) => doorsFrom(run, room))
  const fromBasket = (room: number) =>
    Math.min(...baskets.map((far) => far.get(room) ?? 9))
  const halls = run.rooms
    .map((_, room) => ({ room, miss: missOf(run, room, fromBasket(room)) }))
    .filter(({ room }) => isFit(run, room))
    .toSorted(
      (a, b) =>
        a.miss - b.miss ||
        run.castle.rooms[a.room].away - run.castle.rooms[b.room].away,
    )
  for (const { room } of halls) {
    const spots = spotsIn(run, room, { aside: 1, over: 3 })
    if (spots.length === 0) continue
    const keeper = { random: (run.random ^ 0x7ea907) >>> 0 }
    // On the floor of the hall, where nobody walks past without seeing it.
    const floor = Math.max(...spots.map(({ y }) => y))
    const low = spots.filter(({ y }) => y === floor)
    fun.pot = {
      room,
      ...pick(keeper, low),
      vy: 0,
      worth: Math.round(WORTH * (1 + run.part / 2)),
      isCarried: false,
      steps: 0,
      health: 0,
      came: 0,
    }
    return
  }
}

/** Whoever lives here and isn't a lord may hear it. */
const kindsIn = (run: Run): FoeName[] =>
  run.rooms.flatMap(({ foes }) =>
    foes
      .filter(({ kind, reign }) => !reign && !kindOf(kind).isBoss)
      .filter(({ kind }) => kind !== "vespergilt")
      .map(({ kind }) => kind),
  )

const callOne = (run: Run, pot: Teapot) => {
  const { hero } = run
  const room = run.rooms[run.at]
  const kinds = kindsIn(run)
  if (kinds.length === 0) return
  const keeper = { random: (run.random ^ (run.step * 7919)) >>> 0 }
  const kind = pick(keeper, kinds)
  const places = floorsIn(
    room.grid,
    room.doors.map(({ box }) => box),
    [hero],
  ).filter(({ x, y }) => {
    const far = Math.hypot(x - hero.x, y - hero.y)
    return far > COMES.near && far < COMES.far && fitsAt(kind, room.grid, x, y)
  })
  if (places.length === 0) return
  const { x, y } = pick(keeper, places)
  pot.came += 1
  room.foes.push(createFoe(kind, IDS + pot.came, x, y))
  room.lostFoes += 1
  tell(run, "answers", { x, y })
}

const whistle = (run: Run, pot: Teapot) => {
  pot.steps += 1
  if (pot.steps % WHISTLES_EVERY === 1) tell(run, "whistles")
  const hunter = hunterOf(run)
  if (hunter) hunter.appetite = 1
  if (!isOpenTo(run, run.at)) return
  const about = run.rooms[run.at].foes.length
  const more =
    pot.steps === FIRST_COME
      ? COME_AT_ONCE
      : pot.steps % ONE_MORE_EVERY === 0
        ? 1
        : 0
  for (let i = 0; i < Math.min(more, MOST - about); i += 1) callOne(run, pot)
}

const fall = ({ rooms }: Run, pot: Teapot) => {
  const { grid } = rooms[pot.room]
  pot.vy = Math.min(FALLS_AT_MOST, pot.vy + FALLS)
  const y = pot.y + pot.vy
  const row = Math.floor(y / CELL)
  const isNew = row * CELL >= pot.y
  const cell = cellAt(grid, Math.floor(pot.x / CELL), row)
  const isHeld = cell === "solid" || (cell === "platform" && isNew)
  if (pot.vy > 0 && isHeld) Object.assign(pot, { y: row * CELL, vy: 0 })
  else pot.y = y
}

/** It is paid for once, by whoever is glad to have it back. */
const payFor = (run: Run, fun: Fun, { worth }: Teapot) => {
  run.gold += worth
  fun.pot = null
  say(fun, "hero", `The good teapot! +${worth}`, 200)
  tell(run, "avenged")
}

export const stepTeapot = (run: Run, fun: Fun) => {
  const { pot } = fun
  const { hero } = run
  if (!pot) return
  if (run.ending) {
    if (run.ending !== "fallen" && pot.isCarried) payFor(run, fun, pot)
    return
  }
  if (!pot.isCarried) {
    fall(run, pot)
    const isBy =
      pot.room === run.at &&
      Math.abs(pot.x - hero.x) < WITHIN &&
      Math.abs(pot.y - hero.y) < WITHIN
    if (!isBy || !hero.held.up || hero.move !== "free") return
    Object.assign(pot, { isCarried: true, health: hero.health })
    say(fun, "hero", "FWEEEEEEE!", 80)
    return
  }
  if (hero.health < pot.health) {
    Object.assign(pot, { isCarried: false, vy: SPRINGS })
    say(fun, "hero", "Clonk.", 60)
    tell(run, "clonks")
    return
  }
  if (pot.room !== run.at) Object.assign(pot, { room: run.at, steps: 0 })
  Object.assign(pot, { x: hero.x, y: hero.y, health: hero.health })
  whistle(run, pot)
}
