import { type Direction, middleOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import { TIP_FROM } from "@/src/sim/heroes/styles/grandmother"
import type { Stats } from "@/src/sim/stats"
import { farBetween } from "./yarn"

/*
 * What her fencing has to know of foes: how far away they are, and whom she faces.
 */

/** She is on guard against foes that are so near. */
const GUARD_WITHIN = 440
const GUARD_LEVEL = 170
const LOOKS_EVERY = 30
/** So far a lunge takes her at least. */
const CARRIED = 70

const gapTo = (hero: Hero, foe: Foe) => Math.abs(foe.x - hero.x) - foe.width / 2

/** In a blow upwards, whoever is overhead: she can't step back from there. */
const isOverhead = ({ isHigh, y, height }: Hero, foe: Foe) =>
  isHigh && foe.y <= y - height

/** Whoever is shoved lands at this part of her reach, if nothing is in the way. */
const SHOVED_TO = 0.75
/** So far a foe is thrown for each pixel that it is thrown in a step. */
const THROWN = 5.5
/** So fast who stands this near has to be thrown, to get to where her tip is. */
export const shoveFor = (hero: Hero, { reach }: Stats, foe: Foe) =>
  Math.max(0, reach * SHOVED_TO - gapTo(hero, foe)) / THROWN

/** Whether it is the tip that gets there. */
export const isAtTip = (hero: Hero, { reach }: Stats, foe: Foe) =>
  isOverhead(hero, foe) || gapTo(hero, foe) >= reach * TIP_FROM

/** Whether a lunge gets there, as that carries her along. */
export const isInLunge = (hero: Hero, { reach }: Stats, foe: Foe) =>
  gapTo(hero, foe) <= reach + CARRIED

/** Whether there is no stone between them. */
export const isOpen = (grid: Grid, hero: Hero, foe: Foe) => {
  const [from, to] = [middleOf(hero), middleOf(foe)]
  const count = Math.ceil(farBetween(from, to) / LOOKS_EVERY)
  return Array.from({ length: Math.max(0, count - 1) }, (_, i) => {
    const part = (i + 1) / count
    const x = from.x + (to.x - from.x) * part
    return isStoneAt(grid, x, from.y + (to.y - from.y) * part)
  }).every((isStone) => !isStone)
}

/**
 * The side that she keeps facing, whichever way she walks, or 0. That is where a foe
 * is near before her, until she turns to another on the side that she goes to.
 */
export const guardOf = (
  hero: Hero,
  foes: readonly Foe[],
  grid: Grid,
): Direction | 0 => {
  const isNearOn = (side: Direction) =>
    foes.some(
      (foe) =>
        (foe.x - hero.x) * side > 0 &&
        gapTo(hero, foe) < GUARD_WITHIN &&
        Math.abs(middleOf(foe).y - middleOf(hero).y) <
          GUARD_LEVEL + foe.height / 2 &&
        isOpen(grid, hero, foe),
    )
  const { left, right } = hero.held
  const way = left === right ? 0 : right ? 1 : -1
  if (way !== 0 && isNearOn(way)) return way
  return isNearOn(hero.facing) ? hero.facing : 0
}
