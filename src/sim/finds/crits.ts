import type { Blow } from "@/src/sim/heroes/knacks/knack"
import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"

/*
 * A crit is a blow of the hero's that does twice as much, or more. Finds say in each
 * step which are. What a find strikes by itself is never one.
 */

/** How many times as much it does. */
export const CRIT = 2
const THREE = 3

/** Whether the moon of a bucket holds this foe up now. */
const isAfloat = ({ finds }: Run, id: number) =>
  finds.things.some(
    ({ find, foe, since }) =>
      find === "moonInABucket" && foe === id && since === null,
  )

/**
 * Whether this one of three is it. It comes at any of these, but once in each three:
 * so nobody waits long for it, and nobody can count on it.
 */
const isLucky = ({ finds: { crit } }: Run): boolean => {
  // From numbers of their own, so that the rest of a run stays as it was.
  if (crit.struck === 0) crit.lucky = draw(crit, THREE)
  const isIt = crit.struck === crit.lucky
  crit.struck = (crit.struck + 1) % THREE
  return isIt
}

/** Whether this blow is a crit. */
export const isCrit = (run: Run, { foe, kind }: Blow): boolean => {
  if (kind === "find") return false
  const { isSure, isOneInThree } = run.finds.crit
  if (isSure || isAfloat(run, foe.id)) return true
  return isOneInThree && isLucky(run)
}
