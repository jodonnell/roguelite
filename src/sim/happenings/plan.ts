import { almanacFor } from "@/src/sim/almanac"
import { draw, type Keeper, pick } from "@/src/sim/random"
import type { Lore, Planned } from "./happening"
import { type HappeningName, happeningOf, happeningNames } from "./index"

/** So many in five castles have two of them. */
const TWICE = 3
/** One in so many times it is something that goes on from an earlier castle. */
const SEQUEL_ODDS = 3
/** The first comes after 1 to 3 rooms that were won, and the second after 2 or 3 more. */
const FIRST_AFTER = 3
const APART = 2

/** Draws what is to happen, and after how many rooms. */
export const planHappenings = (
  keeper: Keeper,
  lore: Lore,
  gone: number,
): Planned[] => {
  if (!almanacFor(gone).has("custom", "happenings")) return []
  const count = draw(keeper, 5) < TWICE ? 2 : 1
  const called = happeningNames.filter((name) =>
    happeningOf(name).isCalled?.(lore),
  )
  const chosen: HappeningName[] = called.slice(0, 1)
  while (chosen.length < count) {
    const left = happeningNames.filter(
      (name) =>
        !happeningOf(name).isCalled &&
        !lore.last.includes(name) &&
        !chosen.includes(name),
    )
    const sequels = left.filter((name) => happeningOf(name).goesOn?.(lore))
    const isSequel = sequels.length > 0 && draw(keeper, SEQUEL_ODDS) === 0
    const seenOf = (name: HappeningName) => lore.seen[name] ?? 0
    const least = Math.min(...left.map(seenOf))
    const fresh = left.filter((name) => seenOf(name) === least)
    chosen.push(pick(keeper, isSequel ? sequels : fresh))
  }
  let after = 0
  return chosen.map((name, i) => {
    after += i === 0 ? 1 + draw(keeper, FIRST_AFTER) : 2 + draw(keeper, APART)
    return { name, after }
  })
}
