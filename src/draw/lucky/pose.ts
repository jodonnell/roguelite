import type { FoeName } from "@/src/sim/foes"
import { isCrouching, isInLeap } from "@/src/sim/lucky/follow"
import type { Lucky } from "@/src/sim/lucky/lucky"
import { kindOf } from "@/src/sim/stepFoes"

/*
 * How the lucky one holds itself, over all that its kind does by itself: it swells as it
 * boasts, leans into its run, and falls on its face. Its hats go along.
 */

export type Lean = Readonly<{
  /** How far it is turned about its feet, and how much wider and taller it is. */
  turn: number
  wide: number
  tall: number
}>

const STILL: Lean = { turn: 0, wide: 1, tall: 1 }
const DOWN_STEPS = 34
const FALLS = 6
const RISES = 9

const leanOfRun = (lucky: Lucky, time: number): Lean => {
  const { foe, downSteps, waitSteps } = lucky
  const { facing } = foe
  if (downSteps > 0) {
    const since = DOWN_STEPS - downSteps
    const part = Math.min(1, since / FALLS, downSteps / RISES)
    return { turn: 1.25 * part * facing, wide: 1, tall: 1 - 0.1 * part }
  }
  if (waitSteps > 0) {
    // It stands on its toes, and looks back.
    const reach = Math.max(0, Math.sin(time * 0.09))
    return {
      turn: 0.07 * reach * facing,
      wide: 1 - 0.05 * reach,
      tall: 1 + 0.09 * reach,
    }
  }
  if (isCrouching(lucky)) return { turn: 0, wide: 1.14, tall: 0.8 }
  if (isInLeap(lucky)) {
    const part = Math.max(-1, Math.min(1, (foe.y - foe.wasY) / 14))
    return { turn: 0.16 * part * facing, wide: 0.94, tall: 1.07 }
  }
  const sways = Math.sin(time * 0.42)
  return {
    turn: 0.15 * facing + sways * 0.09,
    wide: 1 + Math.abs(sways) * 0.05,
    tall: 1 - Math.abs(sways) * 0.06,
  }
}

export const leanOf = (lucky: Lucky, alpha: number): Lean => {
  const { mood, steps, blindSteps } = lucky
  const time = steps + alpha
  switch (mood) {
    case "struts": {
      const proud = 0.5 + 0.5 * Math.sin(time * 0.16)
      return { turn: 0, wide: 1 + 0.05 * proud, tall: 1 + 0.08 * proud }
    }
    case "gasps": {
      // All of it goes up, and stays there, trembling.
      const up = Math.min(1, time / 6)
      const shakes = time > 18 ? Math.sin(time * 1.9) * 0.025 : 0
      return { turn: shakes, wide: 1 - 0.13 * up, tall: 1 + 0.17 * up }
    }
    case "flees":
      return leanOfRun(lucky, time)
    case "pants": {
      const breath = Math.sin(time * 0.3)
      return { turn: 0, wide: 1 + 0.06 * breath, tall: 0.95 - 0.06 * breath }
    }
    case "fights":
      return blindSteps > 0
        ? { turn: Math.sin(blindSteps * 0.24) * 0.13, wide: 1, tall: 1 }
        : STILL
    default:
      return STILL
  }
}

/** Where a hat sits, from the middle of the feet of one that faces right. */
type Head = Readonly<{ x: number; up: number; size: number }>

/** Where the top of their body isn't where they have their head. */
const HEADS: Partial<Record<FoeName, Partial<Head>>> = {
  buttress: { x: 44, up: 214 },
  dandelord: { up: 122 },
  lonesole: { x: -48, up: 204 },
  lumbago: { x: 62, up: 298 },
  pewter: { x: 108, size: 0.9 },
  rodomontade: { up: 236 },
  sockdolager: { x: 114, up: 126 },
}

export const headOf = (kind: FoeName): Head => {
  const { height, width } = kindOf(kind)
  const size = Math.max(0.6, Math.min(0.95, width / 105))
  return { x: 0, up: height - 6, size, ...HEADS[kind] }
}
