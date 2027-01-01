import type { HeroName } from "@/src/sim/heroes"
import { affordable, costOf, type Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { heroOf } from "@/src/sim/upgrades/tree"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"

/** Nobody feels this before a spell is found. */
const WAITS: readonly UpgradeName[] = ["dogEar"]

/** Whether who sets out now will notice it in the next fight. */
const isFelt = (name: UpgradeName, hero: HeroName): boolean => {
  if (WAITS.includes(name)) return false
  const { branch, hatches, levels }: Upgrade = upgrades[name]
  const isForIt = [null, hero].includes(heroOf(name))
  // What can be bought without end brings only a little each time.
  return isForIt && !hatches && branch !== "gold" && levels !== Infinity
}

/**
 * The feather that somebody is led to who has gold for one: the one chosen last time, or
 * else the dearest that is felt. Null if there is nothing that can be paid for.
 */
export const payableFor = (
  legacy: Legacy,
  hero: HeroName,
  last: UpgradeName | null,
): UpgradeName | null => {
  const all = affordable(legacy)
  if (last && all.includes(last)) return last
  const felt = all.filter((name) => isFelt(name, hero))
  const [dearest] = (felt.length > 0 ? felt : all).sort(
    (a, b) => (costOf(legacy, b) ?? 0) - (costOf(legacy, a) ?? 0),
  )
  return dearest ?? null
}
