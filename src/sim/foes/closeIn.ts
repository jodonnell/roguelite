import { type Direction, isLedgeAhead } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { isHunter } from "@/src/sim/hunter/hunter"
import { isSeen } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { wayThrough } from "./apart"
import type { Foe } from "./foe"
import type { FoeName } from "./index"
import { kindOf } from "./kinds"

/*
 * Whoever sees the hero comes closer. Else each waits at home until it is found, and falls
 * alone before it has done anything.
 */

/** These have a place of their own, which is what they are about. */
const STAYS: ReadonlySet<FoeName> = new Set([
  "moonbob",
  "crumbailiff",
  "inglecrook",
  "gavelkind",
  "buttress",
  "dingle",
  "cousin",
  "tureen",
])

/** So fast they come in the first part, and so much faster in each behind it. */
const WALKS = { first: 3, each: 0.8 }
const FLIES = { first: 4, each: 1 }
/** How soon what flies has turned that way. */
const TURNS = 0.1
/** It stands still this far from the hero, and the next ones a little farther away. */
const NEAREST = 5 * CELL
const APART = 1.5 * CELL
const MOST_APART = 2
/** Who walks doesn't come to a hero who is so much higher or lower. */
const SAME_HEIGHT = 4 * CELL
/** What flies comes to this far over the hero, and no faster up or down than that. */
const OVER = 2 * CELL
const MOST_UP = 3

const isAtEase = (foe: Foe) => {
  const { kind, mood, bond, reign, purse, isAsleep } = foe
  const { isBoss, hangs } = kindOf(kind)
  if (mood !== "idle" || bond || reign || purse > 0 || isAsleep) return false
  return !isBoss && !hangs && !isHunter(foe) && !STAYS.has(kind)
}

/** How many stand nearer to the hero on its side already, as far as that matters. */
const nearer = (foe: Foe, { hero, rooms, at }: Run): number => {
  const far = Math.abs(foe.x - hero.x)
  const isNearer = ({ x }: Foe) =>
    x < hero.x === foe.x < hero.x && Math.abs(x - hero.x) < far
  return Math.min(MOST_APART, rooms[at].foes.filter(isNearer).length)
}

const fly = (foe: Foe, { hero }: Run, way: Direction, speed: number) => {
  const up = hero.y - OVER - (foe.y - foe.height / 2)
  const rise = Math.max(-MOST_UP, Math.min(MOST_UP, up / CELL))
  foe.vx += (way * speed - foe.vx) * TURNS
  foe.vy += (rise - foe.vy) * TURNS
}

/** To be called after a foe has done what it does by itself, before it moves. */
export const closeIn = (foe: Foe, run: Run) => {
  if (!isAtEase(foe) || !isSeen(foe)) return
  const { hero, rooms, at, part } = run
  const { grid } = rooms[at]
  const way: Direction = hero.x < foe.x ? -1 : 1
  const nearest = NEAREST + nearer(foe, run) * APART
  if (Math.abs(hero.x - foe.x) < nearest) return
  const ahead = foe.x + way * (foe.width / 2 + CELL / 2)
  if (isStoneAt(grid, ahead, foe.y - foe.height / 2)) return
  if (kindOf(foe.kind).flies) {
    fly(foe, run, way, FLIES.first + FLIES.each * part)
    return
  }
  if (!foe.isGrounded || Math.abs(hero.y - foe.y) > SAME_HEIGHT) return
  if (isLedgeAhead(foe, grid, way) || wayThrough(foe, run, way) !== way) return
  foe.facing = way
  foe.vx = way * Math.max(WALKS.first + WALKS.each * part, Math.abs(foe.vx))
}
