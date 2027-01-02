import type { Foe } from "@/src/sim/foes/foe"
import {
  AIMED_STEPS,
  HEAVES,
  HEAVE_STEPS,
  ATTACKS,
  type AttackName,
  isAttack,
} from "@/src/sim/foes/tallboyarAttacks"
import type { Tall } from "@/src/sim/foes/tallboyarBody"
import { smoothFrom } from "../between"

/*
 * Where he is in what he does. All of him acts by this, so that hands, drawers and face do
 * it together: he notices, gathers, holds his breath, gives a last sign, and lets go.
 */

/** So long before every blow of his comes the last sign, whatever he does. */
const SIGN_STEPS = 12

export type Beat = Readonly<{
  attack: AttackName | "none"
  mood: "idle" | "windup" | "strike" | "rest"
  /** For how many steps he has been at it. */
  steps: number
  /** How many are left until he lets go, as he winds up. */
  left: number
  /** How far he has gathered for the blow, from 0 to 1. */
  gathers: number
  /** How far he holds it back, a little more until the end. */
  holds: number
  /** From 0 to 1 within the last sign. */
  sign: number
  /** As he leans he heaves, and each heave begins with a jerk: that goes from 1 to 0. */
  heaves: number
}>

const STILL: Beat = {
  attack: "none",
  mood: "idle",
  steps: 0,
  left: Infinity,
  gathers: 0,
  holds: 0,
  sign: 0,
  heaves: 0,
}

/** From when on he gathers, in steps of each wind-up. What his hands do is aimed first. */
const GATHERS_FROM: Readonly<Partial<Record<AttackName, number>>> = {
  shuts: 10,
  leans: 8,
}

export const beatOf = (lord: Foe | undefined): Beat => {
  if (!lord) return STILL
  const { attack, moodSteps: steps } = lord
  const mood = lord.mood as Beat["mood"]
  if (!isAttack(attack)) return { ...STILL, mood, steps }
  if (mood !== "windup") return { ...STILL, attack, mood, steps }
  const { windupSteps } = ATTACKS[attack]
  const left = windupSteps - steps
  const from = GATHERS_FROM[attack] ?? windupSteps - AIMED_STEPS
  return {
    attack,
    mood,
    steps,
    left,
    gathers: smoothFrom(from, from + 24, steps),
    holds: smoothFrom(from + 16, windupSteps, steps),
    sign: left < SIGN_STEPS ? 1 - left / SIGN_STEPS : 0,
    heaves:
      attack === "leans" && steps < HEAVES * HEAVE_STEPS
        ? 1 - (steps % HEAVE_STEPS) / HEAVE_STEPS
        : 0,
  }
}

/** What has just befallen him. */
export type Plight = "none" | "knots" | "slapped" | "worn"

/** He is out of breath, and this is why: he still shows what his hands did last. */
export const plightOf = (
  lord: Foe | undefined,
  tall: Tall,
  before: string,
): Plight => {
  if (lord?.attack !== "gasps") return "none"
  if (tall.other) return "knots"
  return before === "slaps" && tall.sleeve ? "slapped" : "worn"
}
