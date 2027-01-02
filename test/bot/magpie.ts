import { boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { type Hero, refresh } from "@/src/sim/hero"
import { inReach } from "@/src/sim/heroes/knacks/magpie"
import {
  forget,
  holdUp,
  HOVER_STEPS,
  isOpen,
  mark,
} from "@/src/sim/heroes/knacks/marks"
import type { Run } from "@/src/sim/state"
import { boxesOf, harmsOf, isRed } from "@/src/sim/stepFoes"
import type { Forecast } from "./forecast"

/** It would rather go through a foe than not, even if it strikes only later. */
const MARK_WORTH = 1.5
/** What it takes out of a blow it can throw back as hard as this. */
const SNATCH_WORTH = 9
/** A hit holds the hero up in the air. */
const AIR_LIFT = 3

/** What the acrobat's own way to fight does in the thoughts of a bot. */
type Acrobat = Readonly<{
  /** How many times as strong a blow on this foe is. */
  edgeOn: (foe: Foe) => number
  /** Whether a blow like that stops nobody. */
  isTickle: (edge: number) => boolean
  isPassing: () => boolean
  /** Whether it has taken the blow that this foe is in the middle of. */
  hasBlowOf: (foe: Foe) => boolean
  /** After each step, with the foes there are. Tells what that is worth. */
  step: (foes: readonly Foe[]) => number
  hit: () => void
}>

/** Gives the hero of a thought a knack of its own, which it can change. */
export const acrobatIn = (run: Run, hero: Hero): Acrobat | null => {
  const { knack } = hero
  if (knack?.of !== "magpie") return null
  const state = {
    ...knack,
    marks: { ...knack.marks },
    snatched: { ...knack.snatched },
    passed: knack.passed && { ...knack.passed },
  }
  hero.knack = state
  const isPassing = () => hero.move === "dash"
  return {
    edgeOn: (foe) =>
      isOpen(foe, hero, hero.facing, state.marks) ? run.stats.edge : 1,
    isTickle: (edge) => edge === 1 && !run.weapon,
    isPassing,
    hasBlowOf: ({ id, mood }) => mood === "strike" && id in state.snatched,
    step(foes) {
      forget(state)
      holdUp(state, hero)
      if (!isPassing()) return 0
      const box = boxOf(hero)
      const passed = foes.filter((foe) =>
        boxesOf(foe).some((one) => overlaps(box, one)),
      )
      state.isPassing = passed.length > 0
      if (!state.isPassing) return 0
      refresh(hero, run.stats)
      hero.dashRest = 0
      hero.safeSteps = Math.max(hero.safeSteps, 10)
      const fresh = passed.filter(({ id }) => !(id in state.marks))
      const snatched = passed.filter((foe) => {
        if (!isRed(foe) || foe.id in state.snatched) return false
        const all = foe.mood === "strike" ? harmsOf(foe) : boxesOf(foe)
        return all.some((one) => overlaps(box, one))
      })
      for (const { id, mood } of snatched) state.snatched[id] = mood
      for (const foe of passed) mark(state, foe)
      return fresh.length * MARK_WORTH + snatched.length * SNATCH_WORTH
    },
    hit() {
      if (hero.isGrounded) return
      hero.vy = Math.min(hero.vy, -AIR_LIFT)
      state.hover = HOVER_STEPS
    },
  }
}

/** Whether a press of her key would do more than grab at the air. */
export const isWorthAPress = (run: Run): boolean => {
  const { knack } = run.hero
  if (knack?.of !== "magpie") return true
  return knack.collar.length > 0 || inReach(knack, run) !== null
}

/** Whether such a shot still flies there, later on. */
export const isSameShot = (
  one: Forecast[number]["shots"][number],
  other: Forecast[number]["shots"][number] | null,
) =>
  other !== null &&
  one.look === other.look &&
  Math.abs(boxOf(one).left - boxOf(other).left) < 260
