import { takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { canCut } from "@/src/sim/stepShots"
import { tellCraft, type Way } from "./way"

/*
 * The draught dachshund eats whatever it bites, and gets longer by it: it bites farther
 * and harder then, and takes longer. When the hero is hurt it gets a fright, and when it
 * finds nothing for long it gets hungry. Both make it shorter again. While the door of its
 * hero stands it lies there, as it always did, and isn't hungry. It eats what a slam leaves.
 */

export type DachshundCraft = {
  of: "dachshund"
  /** How many pieces longer it is than at first, and how much it has eaten since. */
  size: number
  /** What it was as this bite began. */
  biting: number
  food: number
  /** Steps since it last had something. */
  hunger: number
  /** The bite that it has swallowed already. */
  swing: number
}

export const LONGEST = 4
/** So much makes it longer by a piece. */
export const MEAL = 4
const HAS = { bite: 1, foe: 2, shot: 2 }
const HUNGRY_STEPS = 420
/** What each piece adds. Times are in steps, all else is a part of what it has. */
const PIECE = {
  reach: 0.29,
  damage: 0.52,
  push: 0.15,
  windup: 1,
  recovery: 1.5,
}

/** How far it bites, as a part of what it does when it is short. */
const stretchOf = (size: number) => 1 + PIECE.reach * size

const blowOf = (
  size: number,
  { damage, reach, push, windup, recovery }: Stats,
): Partial<Stats> => ({
  damage: damage * (1 + PIECE.damage * size),
  reach: Math.round(reach * stretchOf(size)),
  push: push * (1 + PIECE.push * size),
  windup: windup + PIECE.windup * size,
  recovery: recovery + Math.round(PIECE.recovery * size),
})

const headOf = ({ hero, stats }: Run, size: number) => ({
  x: hero.x + hero.facing * stats.reach * stretchOf(size),
  y: hero.y - hero.height / 2,
})

const eat = (state: DachshundCraft, run: Run, much: number) => {
  state.hunger = 0
  if (state.size === LONGEST) return
  state.food += much
  if (state.food < MEAL) return
  state.food -= MEAL
  state.size += 1
  const what = state.size === LONGEST ? "full" : "grows"
  const force = state.size / LONGEST
  tellCraft(run, "dachshund", what, headOf(run, state.size), { force })
}

const shrink = (state: DachshundCraft, run: Run, what: string) => {
  state.hunger = 0
  state.food = 0
  if (state.size === 0) return
  state.size -= 1
  tellCraft(run, "dachshund", what, headOf(run, state.size))
}

export const dachshund: Way<DachshundCraft> = {
  create: () => ({
    of: "dachshund",
    size: 0,
    biting: 0,
    food: 0,
    hunger: 0,
    swing: -1,
  }),
  begins(state) {
    state.biting = state.size
  },
  change: ({ biting }, stats) => blowOf(biting, stats),
  hit(state, run, { kind }) {
    const { swings } = run.hero
    const isSwing = kind === "swing"
    if (!isSwing && kind !== "plunge" && kind !== "knack") return
    if (isSwing && state.swing === swings) return
    state.swing = swings
    eat(state, run, HAS.bite)
  },
  felled(state, run) {
    eat(state, run, HAS.foe)
  },
  meets(state, run, shot) {
    if (!canCut(shot)) return false
    takeAway(run, shot)
    tellCraft(run, "dachshund", "gulp", shot)
    eat(state, run, HAS.shot)
    return true
  },
  hurt(state, run) {
    shrink(state, run, "fright")
  },
  step(state, run) {
    const { knack } = run.hero
    if (knack?.of === "doorward" && knack.door) return
    state.hunger += 1
    if (state.hunger > HUNGRY_STEPS) shrink(state, run, "hungry")
  },
}
