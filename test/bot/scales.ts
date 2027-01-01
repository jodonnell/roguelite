import {
  flip,
  heftOf,
  himIn,
  isIn,
  isOver,
  HOLD_STEPS,
  panX,
  panY,
  PAN_HALF,
  scalesIn,
} from "@/src/sim/foes/hundredwightHeft"
import type { Foe } from "@/src/sim/foes/foe"
import { forceOf, isGallopedInto } from "@/src/sim/furniture/greatScales"
import { CELL } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"

/*
 * What a bot knows of the great scales: that whoever comes down hard in the pan that
 * the Hundredwight isn't in throws him up.
 */

/** What it is worth to throw him, in health, and to meet him as he comes down. */
const THROWN_WORTH = 60
const MET_WORTH = 90
/** From so strong a landing on it is worth as much. */
const STRONG = 230
/** Whatever is higher than this isn't the floor. */
const LOW = 14 * CELL
/** So many steps after it, he has to come down. */
const MEETS_WITHIN = HOLD_STEPS - 1

const isOpen = ({ attack, mood }: Foe) =>
  attack === "over" || attack === "thrown" || mood === "idle"

/** Whether this is in the pan that he isn't in, which is as good a place as any. */
export const isInFreePan = (run: Run, { x, y }: Pick<Hero, "x" | "y">) => {
  const scales = scalesIn(run)
  const him = himIn(run)
  if (!scales || !him) return false
  const side = flip(heftOf(him).side)
  return isOver(x, side, 20) && y < LOW && y <= panY(scales, side) + 4
}

/** The spots over the pan that is worth coming down in now, if there is one. */
export const spotsOverPan = (
  run: Run,
  seen: readonly Foe[],
  spots: readonly Readonly<{ x: number; y: number }>[],
): ReadonlyMap<number, number> => {
  const goals = new Map<number, number>()
  const him = seen.find(({ kind }) => kind === "hundredwight")
  if (!him || !scalesIn(run) || him.attack === "over") return goals
  if (him.attack === "thrown") return goals
  const middle = panX(scalesIn(run), flip(heftOf(him).side))
  spots.forEach(({ x, y }, spot) => {
    const aside = Math.abs(x - middle)
    // The pan hangs higher than where the ways know it: they lead to what is beside it.
    const isBeside = aside > PAN_HALF && aside < PAN_HALF + 2 * CELL
    if (isBeside && y < LOW) goals.set(spot, aside / 20)
  })
  return goals
}

/** What a slam of a door is worth, which may stand in the pan that he isn't in. */
export const slamInPan = (
  run: Run,
  door: Readonly<{ x: number; y: number }>,
  [his]: readonly Foe[],
) => {
  const scales = scalesIn(run)
  if (!scales || his?.kind !== "hundredwight" || his.safeSteps > 0) return 0
  const side = flip(heftOf(his).side)
  const isThere =
    isOver(door.x, side) && Math.abs(door.y - panY(scales, side)) < 4
  return isThere && isIn(his, flip(side)) && !isOpen(his) ? THROWN_WORTH : 0
}

/** Watches the hero fall in the thoughts of a bot, and tells what its landing is worth. */
export const landingOn = (run: Run, hero: Hero) => {
  const scales = scalesIn(run)
  const him = himIn(run)
  if (!scales || !him) return null
  let { top } = heftOf(him)
  let speed = 0
  return (wasGrounded: boolean, foesAt: (later: number) => readonly Foe[]) => {
    const isPlunge =
      hero.move === "plunge" || speed >= 27 || isGallopedInto(hero)
    if (!hero.isGrounded) {
      top = hero.vy < 0 ? hero.y : Math.min(top, hero.y)
      speed = hero.vy
      return 0
    }
    const from = top
    top = hero.y
    speed = 0
    const side = hero.x < panX(scales, 1) - 270 ? -1 : 1
    if (wasGrounded || !isOver(hero.x, side, hero.width / 2)) return 0
    if (Math.abs(hero.y - panY(scales, side)) > 4) return 0
    const fall = Math.max(0, hero.y - from)
    const force = forceOf(run, scales, side, { fall, isPlunge })
    const part = Math.min(1.3, force / STRONG)
    const [his] = foesAt(0)
    if (!his || his.kind !== "hundredwight" || his.safeSteps > 0) return 0
    if (isIn(his, flip(side))) {
      return isOpen(his) || part < 0.5 ? 0 : THROWN_WORTH * part
    }
    const [soon] = foesAt(MEETS_WITHIN)
    const isMet = soon && his.attack !== "thrown" && isIn(soon, flip(side))
    return isMet ? MET_WORTH * part : 0
  }
}
