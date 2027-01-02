import type { Foe } from "./foes/foe"
import { SCREEN_COLUMNS, SCREEN_ROWS } from "./grid"
import type { Run } from "./state"
import { kindOf } from "./stepFoes"

/**
 * How near the picture is to the hero: 2 is the usual way. The others are there to compare:
 * 0 is as it was at first, 1 a little nearer, and 3 very near. Nobody attacks from where it isn't seen, so
 * the rules have to know of it.
 */
export type Near = 0 | 1 | 2 | 3
/** How near it is, if nobody asks for anything else. */
export const USUAL_NEAR: Near = 2
export const nearOf = ({ near }: Pick<Run, "near">): Near => near ?? USUAL_NEAR

/**
 * So far from the hero something is still seen for sure: beside it, over it, and under it
 * with all of its body.
 */
const SIGHTS: Readonly<
  Record<Near, Readonly<{ aside: number; above: number; below: number }>>
> = {
  0: { aside: 780, above: 470, below: 330 },
  1: { aside: 650, above: 410, below: 270 },
  2: { aside: 570, above: 350, below: 230 },
  3: { aside: 430, above: 260, below: 170 },
}

/** The halls of lords are seen from wall to wall, or as far as the lord is. */
const isInLordsHall = ({ castle, at }: Run) =>
  at === castle.boss || at === castle.lodger

/** Whether a room that is so many cells wide, or high, is all in the picture. */
const isSeenAcross = (run: Run, cells: number, most: number) =>
  cells <= most && (nearOf(run) === 0 || isInLordsHall(run))

/** Whether the hero sees what is there, wherever the camera is. */
export const isInSight = (
  { x, y }: Readonly<{ x: number; y: number }>,
  run: Run,
  farther = 0,
): boolean => {
  const { hero, rooms, at } = run
  const { grid } = rooms[at]
  const { aside, above } = SIGHTS[nearOf(run)]
  return (
    (isSeenAcross(run, grid[0].length, SCREEN_COLUMNS) ||
      Math.abs(x - hero.x) <= aside + farther) &&
    (isSeenAcross(run, grid.length, SCREEN_ROWS) ||
      Math.abs(y - hero.y) <= above + farther)
  )
}

/** Who has begun may draw back by so much out of a nearer picture, and doesn't give up. */
const DRAWS_BACK = 80
/**
 * Whether a foe is in sight, or has wound up there and is hardly out of it. What hangs on a
 * rod is looked for where it hangs, or it would swing out of sight.
 */
export const isFoeInSight = (foe: Foe, run: Run): boolean => {
  if (nearOf(run) === 0) return isInSight(foe, run)
  const { homeX, homeY, x, height } = foe
  const { hangs, flies } = kindOf(foe.kind)
  // What is high up in the air is above all the larger the farther its head is over its feet.
  const at = hangs
    ? { x: homeX, y: homeY }
    : { x, y: flies ? foe.y - height / 2 : foe.y }
  return isInSight(at, run, foe.mood === "windup" ? DRAWS_BACK : 0)
}

/** Whoever comes into sight looks for so long first: by then the camera has come too. */
export const LOOKS_STEPS = 30

/**
 * To be called in every step, for each foe. Who is gone from sight for a moment looks for no
 * longer than that when it is back.
 */
export const lookAtHero = (foe: Foe, run: Run) => {
  foe.looks = isFoeInSight(foe, run)
    ? Math.max(0, foe.looks - 1)
    : Math.min(LOOKS_STEPS, foe.looks + 1)
}

/** By then the camera has come so far that it is in the picture. */
const IN_PICTURE = LOOKS_STEPS / 5

/** Whether it is in the picture, or was a moment ago, and so may wind up. */
export const isSeen = ({ looks }: Foe): boolean => looks < IN_PICTURE

/** Whether it has been in sight for a while, and so may strike. */
export const hasLooked = ({ looks }: Foe): boolean => looks === 0

/** Whether all of what stands there is seen, down to its feet. */
export const isInFullSight = (
  place: Readonly<{ x: number; y: number }>,
  run: Run,
): boolean =>
  isInSight(place, run) &&
  (isSeenAcross(run, run.rooms[run.at].grid.length, SCREEN_ROWS) ||
    place.y - run.hero.y <= SIGHTS[nearOf(run)].below)
