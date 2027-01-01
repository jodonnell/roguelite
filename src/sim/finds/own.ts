import { draw, pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { type FindName, findOf } from "./index"

/*
 * Some finds change what only one hero can do. Nobody else is offered them.
 */

export const isOpenTo = ({ ringer }: Run, name: FindName): boolean => {
  const { hero } = findOf(name)
  return !hero || hero === ringer.hero
}

/** One in so many hands of cards has none of them, though there are some left. */
const WITHOUT = 3

/** A find of the hero's own among these, for most hands of cards. */
export const pickOwn = (
  run: Run,
  left: readonly FindName[],
): FindName | null => {
  const own = left.filter((name) => findOf(name).hero === run.ringer.hero)
  if (own.length === 0 || draw(run, WITHOUT) === 0) return null
  return pick(run, own)
}
