import type { Box, Direction } from "@/src/sim/body"
import {
  flip,
  heftOf,
  himIn,
  isHeld,
  isIn,
  isOver,
  ouncesIn,
  PAN_HALF,
  scalesIn,
  panX,
  panY,
  setHeft,
  slam,
  SLAM_SPEED,
} from "@/src/sim/foes/hundredwightHeft"
import { pressed } from "@/src/sim/foes/hundredwightFlights"
import { CELL } from "@/src/sim/grid"
import { type Hero, PLUNGE_SPEED } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Ledge, type Piece, tell } from "./piece"

const SIDES = [-1, 1] as const

/** How strongly it comes down with the weapon first, and how much of a mere fall counts. */
const PLUNGE_FALL = 60
const FALL_PART = 0.45
/** Whoever jumps in comes down from so high. From lower a pan only dips. */
export const LEAST_FALL = 1.2 * CELL
/** What each little weight in the pan adds, and each thing that is brought along. */
const OUNCE_FORCE = 50
/** A door in it counts as much as two of them. */
const DOOR_FORCE = 100
/** Twice as heavy is no more than this much stronger. */
const WEIGHT_POWER = 0.22

/** How far down the hero alone presses a pan. */
const LEANS = 0.6
const EASE = 0.045

/** What the moat angler has on the boat. */
const loadOf = ({ hero }: Run) =>
  hero.knack?.of === "angler" ? hero.knack.boat.length : 0

/** A war horse at a gallop is as much as anybody who comes down with the weapon first. */
export const isGallopedInto = ({ knack }: Hero) =>
  knack?.of === "warhorse" && knack.phase === "gallop"

const doorIn = ({ hero }: Run) =>
  hero.knack?.of === "doorward" ? hero.knack.door : null

/** Whether he has set down his door in this pan. */
const hasDoor = (run: Run, scales: Piece, side: Direction) => {
  const door = doorIn(run)
  return (
    !!door &&
    isOver(door.x, side) &&
    Math.abs(door.y - panY(scales, side)) < TOUCHES
  )
}
const TOUCHES = 3

/** Even unwound it takes who is busy by surprise, and each turn throws him higher. */
const SLAM_FORCE = 175
const TURN_FORCE = 20
/** Something comes down in a pan from afar. In the free one that is as good as a plunge. */
const press = (run: Run, scales: Piece, side: Direction, force: number) => {
  const him = himIn(run)
  if (!him || isIn(him, side)) return
  slam(scales, side, force)
  tell(run, scales, "slams", { x: panX(scales, side), y: panY(scales, side) })
  pressed(him, run, side, force)
}
/** The doorward slams his door that stands there. */
export const pressPan = (run: Run, door: Readonly<{ turns: number }>) => {
  const scales = scalesIn(run)
  const side = scales && SIDES.find((one) => hasDoor(run, scales, one))
  if (side) press(run, scales, side, SLAM_FORCE + door.turns * TURN_FORCE)
}

/** The miller shakes a pan, or his flour goes up so near over it. */
export const blowOnPan = (run: Run, { left, right, top, bottom }: Box) => {
  const scales = scalesIn(run)
  const side = SIDES.find((one) => isOver((left + right) / 2, one))
  if (!scales || !side) return
  const y = panY(scales, side)
  if (y > (top + bottom) / 2 && y < bottom) press(run, scales, side, SLAM_FORCE)
}

const isStoodOn = ({ hero }: Run, scales: Piece, side: Direction) =>
  hero.isGrounded &&
  isOver(hero.x, side, hero.width / 2) &&
  Math.abs(hero.y - panY(scales, side)) < TOUCHES

/** Where the scales come to rest by themselves. */
const restOf = (run: Run, scales: Piece): number => {
  const him = himIn(run)
  const his = him && SIDES.find((side) => isIn(him, side))
  if (his) return his
  const onSide = (side: Direction) =>
    (isStoodOn(run, scales, side) ? LEANS : 0) +
    (hasDoor(run, scales, side) ? LEANS / 2 : 0) +
    ouncesIn(run, side).length * 0.12
  return Math.max(-1, Math.min(1, onSide(1) - onSide(-1)))
}

const towards = (from: number, to: number, by: number) =>
  from < to ? Math.min(to, from + by) : Math.max(to, from - by)

/** How strongly the hero has come down in a pan, as how far it has fallen. */
export const forceOf = (
  run: Run,
  scales: Piece,
  side: Direction,
  { fall, isPlunge }: Readonly<{ fall: number; isPlunge: boolean }>,
) => {
  const heavy = run.stats.weight ** WEIGHT_POWER
  const more =
    (ouncesIn(run, side).length + loadOf(run)) * OUNCE_FORCE +
    (hasDoor(run, scales, side) ? DOOR_FORCE : 0)
  return (isPlunge ? fall + PLUNGE_FALL : fall * FALL_PART) * heavy + more
}

/**
 * The scales of the weigh house. Whoever jumps into one pan throws up what is
 * in the other. `turn` is how they hang, and `vx` the side that has come down last.
 */
export const greatScales: FurnitureKind = {
  ledges: (scales): Ledge[] =>
    SIDES.map((side) => {
      const x = panX(scales, side)
      return {
        left: x - PAN_HALF,
        right: x + PAN_HALF,
        y: panY(scales, side),
      }
    }),
  /** It is worth coming down in the pan that he isn't in. */
  asks(scales, run) {
    const him = himIn(run)
    if (!him || him.safeSteps > 0) return []
    const side = flip(heftOf(him).side)
    if (!isIn(him, flip(side))) return []
    const [x, y] = [panX(scales, side), panY(scales, side)]
    return [{ left: x - PAN_HALF, right: x + PAN_HALF, top: y - 8, bottom: y }]
  },
  step(scales, run) {
    const { hero } = run
    const him = himIn(run)
    if (him) {
      // It counts from where it last went up.
      const isRising = hero.isGrounded || hero.vy < 0
      const top = isRising ? hero.y : Math.min(heftOf(him).top, hero.y)
      setHeft(him, { top })
    }
    const door = doorIn(run)
    const under = SIDES.find((side) => hasDoor(run, scales, side))
    const ounces = SIDES.map((side) => ouncesIn(run, side))
    const isStuck = isHeld(scales, him)
    if (!isStuck) scales.vx = 0
    const to = isStuck ? scales.vx : restOf(run, scales)
    scales.turn = towards(scales.turn, to, isStuck ? SLAM_SPEED : EASE)
    // All that lies in a pan goes along with it.
    if (door && under) door.y = panY(scales, under)
    SIDES.forEach((side, i) => {
      for (const ounce of ounces[i]) ounce.y = panY(scales, side)
    })
  },
  landed(scales, run, speed, which) {
    const side = SIDES[which]
    const him = himIn(run)
    if (!him || run.ending) return
    const isPlunge = speed >= PLUNGE_SPEED || isGallopedInto(run.hero)
    const fall = Math.max(0, panY(scales, side) - heftOf(him).top)
    const force = forceOf(run, scales, side, { fall, isPlunge })
    const at = { x: run.hero.x, y: panY(scales, side) }
    if (isIn(him, side) || !(isPlunge || fall >= LEAST_FALL)) {
      tell(run, scales, "dips", at)
      return
    }
    slam(scales, side, force)
    tell(run, scales, "slams", at)
    pressed(him, run, side, force)
  },
}
