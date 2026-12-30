import { seedRandom } from "./random"
import type { Run } from "./state"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"

/** What is handed down from one heir to the next. */
export type Legacy = {
  random: number
  gold: number
  levels: Levels
  /** How many times the boss was beaten. */
  bosses: number
}

export const createLegacy = (seed: number): Legacy => ({
  random: seedRandom(seed),
  gold: 0,
  levels: {},
  bosses: 0,
})

/** The price of the next level, or null if there is none. */
export const costOf = (
  { levels }: Pick<Legacy, "levels">,
  name: UpgradeName,
): number | null => {
  const { cost, growth, levels: most } = upgrades[name]
  const level = levels[name] ?? 0
  return level < most ? Math.round(cost * growth ** level) : null
}

/** Buys the next level, if there is one and the gold is enough. */
export const buy = (legacy: Legacy, name: UpgradeName): boolean => {
  const cost = costOf(legacy, name)
  if (cost === null || cost > legacy.gold) return false
  legacy.gold -= cost
  legacy.levels[name] = (legacy.levels[name] ?? 0) + 1
  return true
}

/** Hands down what an heir has gained, at the end of its run. */
export const endRun = (legacy: Legacy, { gold, ending }: Run) => {
  legacy.gold += gold
  if (ending === "won") legacy.bosses += 1
}

/** A castle never has more color than this at the start: some is always lost. */
const MOST_START_COLOR = 0.35
/** How many upgrades it takes to get half of that, and what a boss counts for. */
const HALFWAY = 20
const BOSS_COUNTS_FOR = 5

/** The color that a new castle has, from bosses beaten and upgrades bought. */
export const startColorOf = ({ levels, bosses }: Legacy): number => {
  const bought = Object.values(levels).reduce((sum, level) => sum + level, 0)
  const gained = bought + bosses * BOSS_COUNTS_FOR
  return (MOST_START_COLOR * gained) / (gained + HALFWAY)
}
