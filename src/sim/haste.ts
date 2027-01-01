import type { Body, Direction } from "./body"
import { CELL, type Grid, hasSpikes } from "./grid"
import type { Hero } from "./hero"
import { isHere } from "./hunter/hunter"
import { luckyHere } from "./lucky/lucky"
import { isWon } from "./room"
import { walkTo } from "./slopes"
import type { Run } from "./state"

/*
 * Where a room is won and has its color back, the hero runs faster, so that the way
 * back is short. It is only its feet that are quicker: `hero.vx` stays as it is, and all
 * that is done out of a run goes by that. So a jump lands where it always does.
 */

/** So much faster it is, as a part of its speed. */
const FASTER = 0.45
/** The same of a gallop, which is twice as fast by itself. */
const GALLOP_FASTER = 0.15
/** From this part of its speed on it runs, and doesn't only set out. */
const RUNS_FROM = 0.95
/** It has run for so many steps before it gets faster. */
export const HASTE_FROM = 8
const COMES_IN = 14
const GOES_IN = 5
/** On the washing it gets there sooner. */
const SPRINGS_IN = 6
/** So far before a ledge, spikes or a wall it is as slow as ever. */
const SEES = 4.5 * CELL

/** The washing of the Bridegone springs under whoever runs on it, also while he is there. */
const isOnWashing = ({ hero, rooms, at }: Run): boolean =>
  rooms[at].pieces.some(
    ({ kind, state, homeX, homeY, length }) =>
      kind === "washLine" &&
      state !== "slack" &&
      hero.y === homeY &&
      Math.abs(hero.x - homeX) <= (length * CELL) / 2,
  )

/** Whether there is nothing in this room that one would have to fight or flee. */
const isQuiet = (run: Run): boolean => {
  const room = run.rooms[run.at]
  return (
    !run.ending &&
    room.color >= 1 &&
    isWon(room) &&
    room.siege?.state !== "shut" &&
    !isHere(run) &&
    !luckyHere(run) &&
    !room.traps.some(({ isSpent, isAsleep }) => !isSpent && !isAsleep)
  )
}

/** Whether the floor goes on ahead, with nothing on it that hurts. */
const isFloorAhead = (body: Body, grid: Grid, way: Direction): boolean => {
  const to = body.x + way * SEES
  const floor = walkTo(grid, body, to)
  if (floor === null) return false
  const [left, right] = way > 0 ? [body.x, to] : [to, body.x]
  return !hasSpikes(grid, left, right, body.y - 1)
}

const isRunning = (hero: Hero, speed: number) => {
  const { held, move, isGrounded, vx } = hero
  const way = Number(held.right) - Number(held.left)
  return move === "free" && isGrounded && vx * way >= speed * RUNS_FROM
}

/** Makes up its mind, before the hero moves. */
export const makeHaste = (run: Run) => {
  const { hero, stats } = run
  if (hero.isGrounded && isOnWashing(run)) {
    const isOff = isRunning(hero, stats.speed * run.odd.pace)
    hero.haste = isOff ? Math.min(1, hero.haste + 1 / SPRINGS_IN) : 0
    return
  }
  if (!isQuiet(run)) {
    hero.haste = 0
    hero.ranFor = 0
    return
  }
  // In the air it has none, but lands as quick as it was.
  if (!hero.isGrounded) return
  if (!isRunning(hero, stats.speed * run.odd.pace)) {
    hero.haste = 0
    hero.ranFor = 0
    return
  }
  hero.ranFor += 1
  const { grid } = run.rooms[run.at]
  const isFree = isFloorAhead(hero, grid, hero.vx < 0 ? -1 : 1)
  const change = isFree ? 1 / COMES_IN : -1 / GOES_IN
  if (hero.ranFor < HASTE_FROM) return
  hero.haste = Math.max(0, Math.min(1, hero.haste + change))
}

/** How many times as far as usual its feet take it in this step. */
export const hasteOf = ({ haste, move, isGrounded, knack }: Hero): number => {
  if (haste === 0 || move !== "free" || !isGrounded) return 1
  const isGallop = knack?.of === "warhorse" && knack.phase === "gallop"
  return 1 + haste * (isGallop ? GALLOP_FASTER : FASTER)
}
