import type { Box } from "@/src/sim/body"
import { isAtTrick } from "@/src/sim/champions/champion"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import {
  around,
  farOf,
  isInside,
  middleOf,
  tell,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"
import { catchPrize } from "./prize"

const WINDUP_STEPS = 46
/** Whoever strikes the rope has so long to lie down. */
const HASTE_STEPS = 36
/** It falls faster and faster. */
const FALL_STEPS = 15
const STRIKE_STEPS = 18
/** For so long it lies there, and is then pulled up. */
const LIES_STEPS = 40
const RISE_STEPS = 90
/** The piano is so large, and a pillow so wide. */
export const PIANO = { wide: 4.6 * CELL, high: 2.7 * CELL }
const PILLOW = 5 * CELL
/** So fast the bed throws up whoever is on its other side, and foes. */
const THROWS = 36
const THROWS_FOES = 25
const STEADY_WEIGHT = 5
/** Whoever is just above the bed is thrown as well. */
const NEAR = 0.7 * CELL
const CLEAT = { half: 34, high: 54 }

/** The end of the bed under the piano, and the one that throws. */
export const landingOf = ({ box, way }: Pick<Trap, "box" | "way">): Box =>
  way > 0
    ? { ...box, left: box.right - PIANO.wide }
    : { ...box, right: box.left + PIANO.wide }
export const throwOf = ({ box, way }: Pick<Trap, "box" | "way">): Box =>
  way > 0
    ? { ...box, right: box.left + PILLOW }
    : { ...box, left: box.right - PILLOW }

/** Where the feet of the piano are, when it has come down so far. */
export const feetOf = ({ box }: Pick<Trap, "box">, at: number) =>
  box.top + PIANO.high + at * (box.bottom - box.top - PIANO.high)

const cleatOf = (trap: Trap): Box => {
  const { x, y } = farOf(trap)
  return around(x, y, CLEAT.half, CLEAT.high)
}

const bounce = (trap: Trap, run: Run) => {
  const end = throwOf(trap)
  const isOn = ({ x, y }: Readonly<{ x: number; y: number }>) =>
    x > end.left && x < end.right && y > end.bottom - NEAR && y <= end.bottom
  const { hero } = run
  if (isOn(hero)) {
    hero.vy = -THROWS
    hero.isJumping = false
    hero.isGrounded = false
    hero.coyote = 0
  }
  for (const foe of run.rooms[run.at].foes) {
    if (!isOn(foe)) continue
    if (isAtTrick(foe) || foes[foe.kind].weight >= STEADY_WEIGHT) continue
    foe.vy = -THROWS_FOES
    foe.isGrounded = false
  }
}

/**
 * A piano hangs over one half of a double bed, and its rope is made fast at the other.
 * It comes down on whoever lies down under it, and whoever is on the other half goes up.
 */
export const upright: TrapKind = {
  name: "Heavy Upright",
  damage: 14,
  foeDamage: 34,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps } = trap
    catchPrize(trap, run)
    const end = landingOf(trap)
    const place = { x: middleOf(end), y: end.bottom }
    switch (mood) {
      case "idle":
        if (isInside(run, end)) turnTo(trap, run, "windup", 0, place)
        break
      case "windup":
        if (moodSteps >= WINDUP_STEPS) turnTo(trap, run, "strike", 0, place)
        break
      case "strike":
        trap.at = Math.min(1, (moodSteps / FALL_STEPS) ** 2)
        if (moodSteps === FALL_STEPS) {
          bounce(trap, run)
          tell(trap, run, "lands", place)
        }
        if (moodSteps >= STRIKE_STEPS) turnTo(trap, run, "rest", 0, place)
        break
      case "rest":
        trap.at = Math.min(1, 1 - (moodSteps - LIES_STEPS) / RISE_STEPS)
        if (moodSteps < LIES_STEPS + RISE_STEPS) break
        trap.at = 0
        turnTo(trap, run, "idle", 0, place)
        break
    }
  },
  harms(trap) {
    const { left, right } = landingOf(trap)
    const bottom = feetOf(trap, trap.at)
    return [{ left, right, top: bottom - PIANO.high, bottom }]
  },
  handles: (trap) => (trap.plan.far ? [cleatOf(trap)] : []),
  onBlow(trap, run) {
    if (trap.mood !== "idle") return true
    const end = landingOf(trap)
    const place = { x: middleOf(end), y: end.bottom }
    turnTo(trap, run, "windup", WINDUP_STEPS - HASTE_STEPS, place)
    return true
  },
}
