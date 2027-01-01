import type { Body, Direction } from "./body"
import { CELL, cellAt, type Grid, hasSpikes, isStoneAt } from "./grid"
import type { Hero } from "./hero"
import { isHere } from "./hunter/hunter"
import { luckyHere } from "./lucky/lucky"
import { isWon } from "./room"
import { walkTo } from "./slopes"
import type { Run } from "./state"

/*
 * Where a room is won and has its color back, the hero runs faster, so that the way
 * back is short. `hero.vx` and `hero.vy` stay as they are, and it only goes through its
 * steps and jumps sooner. So a jump has the arc that it always has, and lands where it does.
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
/** So far before spikes or a deep drop it is as slow as ever. */
const SEES = 4.5 * CELL
/** As many cells as every hero can jump: a step down like that is none to fear. */
const STEP_DOWN = 3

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

/** How high the floor is that one comes down on at a place, if that is only a step down. */
const stepDownAt = (grid: Grid, x: number, y: number): number | null => {
  const column = Math.floor(x / CELL)
  const from = Math.ceil(y / CELL)
  for (let row = from; row <= from + STEP_DOWN; row += 1) {
    if (!["empty", "spikes"].includes(cellAt(grid, column, row)))
      return row * CELL
  }
  return null
}

/** Whether nothing ahead hurts, and it couldn't fall further than it can jump. */
const isSafeAhead = (body: Body, grid: Grid, way: Direction): boolean => {
  const end = body.x + way * SEES
  let { x, y } = body
  while (x !== end) {
    const next = way > 0 ? Math.min(end, x + CELL) : Math.max(end, x - CELL)
    const floor = walkTo(grid, { x, y }, next)
    // A wall only stops it.
    if (floor === null && isStoneAt(grid, next, y - 1)) return true
    const down = floor ?? stepDownAt(grid, next, y)
    if (down === null) return false
    if (hasSpikes(grid, Math.min(x, next), Math.max(x, next), down - 1))
      return false
    x = next
    y = down
  }
  return true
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
  hero.isFleet = isQuiet(run)
  if (!hero.isFleet) {
    hero.haste = 0
    hero.ranFor = 0
    return
  }
  if (!hero.isGrounded) {
    // What blows, throws or holds it does so as strongly as ever.
    const isFree = hero.vy === hero.leftVy && !hero.cling && !hero.hopSteps
    hero.haste = isFree ? Math.min(1, hero.haste + 1 / COMES_IN) : 0
    return
  }
  if (!isRunning(hero, stats.speed * run.odd.pace)) {
    hero.haste = 0
    hero.ranFor = 0
    return
  }
  hero.ranFor += 1
  const { grid } = run.rooms[run.at]
  const isFree = isSafeAhead(hero, grid, hero.vx < 0 ? -1 : 1)
  const change = isFree ? 1 / COMES_IN : -1 / GOES_IN
  if (isFree && hero.ranFor < HASTE_FROM) return
  hero.haste = Math.max(0, Math.min(1, hero.haste + change))
}

/** How many times as far as usual it gets in this step. */
export const hasteOf = (hero: Hero): number => {
  const { haste, move, isGrounded, isFleet, knack } = hero
  if (haste === 0 || move !== "free" || !(isGrounded || isFleet)) return 1
  const isGallop = knack?.of === "warhorse" && knack.phase === "gallop"
  return 1 + haste * (isGallop ? GALLOP_FASTER : FASTER)
}
