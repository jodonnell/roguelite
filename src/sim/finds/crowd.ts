import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Thing } from "./find"
import { mightOf } from "./harm"
import type { FindName } from "./index"
import { gainOf } from "./themes"

/*
 * What the finds have in common that carry a blow on to others.
 */

/** Whoever is as heavy as this stays where it is. */
const HEAVY = 5

/** Whether a foe can be thrown about. */
export const isLoose = (foe: Foe): boolean =>
  kindOf(foe.kind).weight < HEAVY &&
  !foe.reign &&
  foe.health > 0 &&
  foe.safeSteps === 0 &&
  foe.heldSteps === 0

/** How much of a blow others feel. */
export const carriedOn = (run: Run, damage: number): number =>
  damage * (1 + gainOf(run, "crowds"))

/** The same for what has no blow to go by. */
export const crowdMight = (run: Run): number => carriedOn(run, mightOf(run))

export const thingsOf = ({ finds }: Run, name: FindName): Thing[] =>
  finds.things.filter(({ find, age, lasts }) => find === name && age < lasts)

/** Moves a thing along with the middle of its foe. Tells who that is, if it is there. */
export const goAlong = (run: Run, thing: Thing): Foe | undefined => {
  const foe = foeWith(run, thing.foe)
  if (!foe) return undefined
  thing.x = foe.x
  thing.y = foe.y - foe.height / 2
  return foe
}
