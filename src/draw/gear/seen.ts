import type { Worn } from "@/src/sim/gear"
import type { Slot } from "@/src/sim/gear/piece"
import { TIERS } from "@/src/sim/gear/tiers"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"

/*
 * What is seen of all that a hero has on. It has to stay the one that was painted: so
 * its head is its own, and only the finest two of the rest are shown. The others work
 * all the same, and the wardrobe shows them.
 */

/** What of the upgrades hangs on the hero for good. */
type Bought = Extract<UpgradeName, "deepPurse" | "nimbleWrists">
type Levels = Readonly<Partial<Record<UpgradeName, number>>>
type Seen = Exclude<Slot, "head"> | Bought

const MOST_SEEN = 2
/** Of two that are as fine as each other, that is seen which covers less. */
const ORDER: readonly Seen[] = [
  "feet",
  "hand",
  "keepsake",
  "deepPurse",
  "nimbleWrists",
  "body",
]

/** How fine it is, from 0 for lead on, or null if it isn't there. */
const finenessOf = (one: Seen, worn: Worn, levels: Levels): number | null => {
  if (one !== "deepPurse" && one !== "nimbleWrists") {
    return worn[one]?.tier ?? null
  }
  const level = levels[one] ?? 0
  if (level === 0) return null
  return (level / upgrades[one].levels) * (TIERS.length - 1)
}

/** What of it all is drawn on the hero. */
export const seenOf = (worn: Worn, levels: Levels = {}): ReadonlySet<Seen> => {
  const there = ORDER.flatMap((one) => {
    const fine = finenessOf(one, worn, levels)
    return fine === null ? [] : [{ one, fine }]
  })
  there.sort((a, b) => b.fine - a.fine)
  return new Set(there.slice(0, MOST_SEEN).map(({ one }) => one))
}
