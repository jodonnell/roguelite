import { seedRandom } from "./random"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"

/** What is handed down from one heir to the next. */
export type Legacy = {
  random: number
  gold: number
  levels: Levels
}

export const createLegacy = (seed: number): Legacy => ({
  random: seedRandom(seed),
  gold: 0,
  levels: {},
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
