import { boxOf, type Direction, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { type Hero, refresh } from "@/src/sim/hero"
import { COLLAR_SIZE } from "@/src/sim/heroes/knacks/magpie"
import {
  forget,
  holdUp,
  HOVER_STEPS,
  isOpen,
  mark,
} from "@/src/sim/heroes/knacks/marks"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { trinkets } from "@/src/sim/trinkets"
import type { Forecast } from "./forecast"

/** What a theft is worth to it, a shot out of the air, and a trick that lasts. */
const THEFT_WORTH = 7
const PLUCK_WORTH = 3
const TRICK_WORTH = 3
/** From so near it thinks that it gets at a foe or a shot. */
const NEAR = 150
const SHOT_NEAR = 180
const THROW_REACH = 520
const LEVEL = 110

/** It would rather go through a foe than not, even if it strikes only later. */
const MARK_WORTH = 1.5
/** A hit holds the hero up in the air. */
const AIR_LIFT = 3

/** What the acrobat's own way to fight does in the thoughts of a bot. */
type Acrobat = Readonly<{
  /** How many times as strong a blow on this foe is. */
  edgeOn: (foe: Foe) => number
  /** Whether a blow like that stops nobody. */
  isTickle: (edge: number) => boolean
  isPassing: () => boolean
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
    passed: knack.passed && { ...knack.passed },
  }
  hero.knack = state
  const isPassing = () => hero.move === "dash"
  return {
    edgeOn: (foe) =>
      isOpen(foe, hero, hero.facing, state.marks) ? run.stats.edge : 1,
    isTickle: (edge) => edge === 1 && !run.weapon,
    isPassing,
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
      for (const foe of passed) mark(state, foe)
      return fresh.length * MARK_WORTH
    },
    hit() {
      if (hero.isGrounded) return
      hero.vy = Math.min(hero.vy, -AIR_LIFT)
      state.hover = HOVER_STEPS
    },
  }
}

export type Cast = Readonly<{
  worth: number
  /** Foes that can do nothing for so many steps. */
  calms: readonly (readonly [foe: number, steps: number])[]
  /** The shot that is gone. */
  shot: Forecast[number]["shots"][number] | null
}>
const NOTHING: Cast = { worth: 0, calms: [], shot: null }

/** Whether the magpie could do anything with its knack now. */
export const canCast = ({ hero }: Run) =>
  hero.knack?.of === "magpie" && hero.move !== "knack"

/**
 * What a press of the knack would bring, as a player guesses it who knows the rule:
 * shots first, then foes that weren't robbed yet, and then it throws.
 */
export const castAs = (
  { hero: { knack } }: Run,
  hero: Hero,
  { foes, shots }: Forecast[number],
): Cast => {
  if (knack?.of !== "magpie") return NOTHING
  const { collar, robbed } = knack
  const isFull = collar.length >= COLLAR_SIZE
  const flying = shots.find(
    ({ x, y, vx, vy }) =>
      (vx !== 0 || vy !== 0) &&
      Math.hypot(x - hero.x, y - (hero.y - hero.height / 2)) < SHOT_NEAR,
  )
  if (flying && !isFull) return { worth: PLUCK_WORTH, calms: [], shot: flying }
  const way: Direction = hero.facing
  const ahead = foes
    .map((foe) => ({
      foe,
      away: (foe.x - hero.x) * way - (foe.width + hero.width) / 2,
      over: Math.abs(foe.y - hero.y),
    }))
    .filter(({ away, over, foe }) => away > -foe.width && over < LEVEL)
    .sort((a, b) => a.away - b.away)
  const prey = ahead.find(({ foe, away }) => {
    return away < NEAR && !(foe.id in robbed) && foe.safeSteps === 0
  })
  if (prey && !isFull) {
    const { foe } = prey
    // Then it walks on, and its touch still hurts.
    const steps = 60
    hero.x = foe.x + way * ((foe.width + hero.width) / 2 + 24)
    hero.facing = way > 0 ? -1 : 1
    hero.safeSteps = Math.max(hero.safeSteps, 22)
    return { worth: THEFT_WORTH, calms: [[foe.id, steps]], shot: null }
  }
  const next = collar.at(-1)
  const [target] = ahead.filter(({ away }) => away < THROW_REACH)
  if (!next || !target) return { ...NOTHING, worth: -1 }
  const { damage } = trinkets[next.trinket]
  const isTrick = ["bell", "ink", "moon"].includes(next.trinket)
  const near = foes.filter(
    ({ x, y }) => Math.hypot(x - target.foe.x, y - target.foe.y) < 300,
  )
  return {
    worth: Math.min(damage, target.foe.health) + (isTrick ? TRICK_WORTH : 1),
    calms: isTrick ? near.map(({ id }) => [id, 60] as const) : [],
    shot: null,
  }
}

/** Whether such a shot still flies there, later on. */
export const isSameShot = (
  one: Forecast[number]["shots"][number],
  other: Forecast[number]["shots"][number] | null,
) =>
  other !== null &&
  one.look === other.look &&
  Math.abs(boxOf(one).left - boxOf(other).left) < 260
