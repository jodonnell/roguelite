import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { tellCraft, type Way } from "./way"

/*
 * The bolster is soft, slow and pushes far, and takes the worst off a hit on the hero.
 * But each blow beats some of its down out, until only the iron in it is left, which is
 * the best there is. In peace it is plumped up again.
 */

export type BolsterCraft = {
  of: "bolster"
  down: number
  /** Steps since it has last lost any. */
  peace: number
  /** The blow that has cost it some already. */
  swing: number
}

export const MOST_DOWN = 8
/** How much harder the iron alone hits, and what is left of its times and its push. */
const IRON = { damage: 2.8, windup: 0.5, recovery: 0.55, push: 0.4 }
const FREEZE = { full: 3, iron: 8 }
/** What it takes off a hit on the hero while it is full, and what that costs. */
const SOFT = 0.6
const TORN = 3
const PEACE_STEPS = 150
const PLUMP_STEPS = 30

const mix = (full: number, iron: number, bare: number) =>
  full + (iron - full) * bare

const blowOf = (
  { down }: BolsterCraft,
  { damage, windup, recovery, push }: Stats,
): Partial<Stats> => {
  const bare = 1 - down / MOST_DOWN
  return {
    damage: damage * mix(1, IRON.damage, bare),
    windup: Math.max(1, Math.round(windup * mix(1, IRON.windup, bare))),
    recovery: Math.round(recovery * mix(1, IRON.recovery, bare)),
    push: push * mix(1, IRON.push, bare),
    hitFreeze: Math.round(mix(FREEZE.full, FREEZE.iron, bare)),
  }
}

/** Some of its down flies out. */
const lose = (state: BolsterCraft, run: Run, count: number) => {
  state.peace = 0
  if (state.down === 0) return
  state.down = Math.max(0, state.down - count)
  const { x, y, height, facing } = run.hero
  const what = state.down === 0 ? "bare" : "puff"
  const at = { x: x + (facing * run.stats.reach) / 2, y: y - height / 2 }
  tellCraft(run, "bolster", what, at, { force: count / TORN })
}

const create = (): BolsterCraft => ({
  of: "bolster",
  down: MOST_DOWN,
  peace: 0,
  swing: -1,
})

export const bolster: Way<BolsterCraft> = {
  create,
  change: blowOf,
  hit(state, run, { kind }) {
    if (kind !== "swing" && kind !== "plunge") return
    state.peace = 0
    if (kind === "swing" && state.swing === run.hero.swings) return
    state.swing = run.hero.swings
    lose(state, run, 1)
  },
  softens(state, run, damage) {
    const full = state.down / MOST_DOWN
    lose(state, run, TORN)
    return Math.ceil(damage * (1 - SOFT * full))
  },
  step(state, run) {
    state.peace += 1
    const isPlumped =
      state.peace > PEACE_STEPS &&
      (state.peace - PEACE_STEPS) % PLUMP_STEPS === 0
    if (!isPlumped || state.down === MOST_DOWN) return
    state.down += 1
    const { x, y, height } = run.hero
    tellCraft(run, "bolster", "plump", { x, y: y - height / 2 })
  },
}
