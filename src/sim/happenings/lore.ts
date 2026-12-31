import { seedRandom } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { giftOf } from "./gifts/give"
import type { Happenings, Lore } from "./happening"
import { planHappenings } from "./plan"

export const createLore = (): Lore => ({
  last: [],
  seen: {},
  came: {},
  debt: 0,
  debtor: "",
  homes: 0,
})

/** What is to happen in a castle. Without a family to tell of it, that is nothing. */
export const createHappenings = (
  random: number,
  gone: number,
  lore?: Lore,
): Happenings => {
  // From numbers of its own, so that all else is as it would be without it.
  const keeper = { random: seedRandom(random + 2) }
  const planned = lore ? planHappenings(keeper, lore, gone) : []
  const known = lore ?? createLore()
  return {
    random: keeper.random,
    lore: { ...known, seen: { ...known.seen }, came: { ...known.came } },
    planned,
    scene: null,
    peace: 0,
    gifts: [],
    past: [],
  }
}

/** What the next heir finds of it. */
export const handOnLore = (run: Run): Lore => {
  const { lore, past } = run.happenings
  return {
    ...lore,
    last: [...past],
    debt: giftOf(run, "debt")?.counts.owes ?? lore.debt,
  }
}
