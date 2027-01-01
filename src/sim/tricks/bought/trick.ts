import type { Foe } from "@/src/sim/foes/foe"
import type { Blow, Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"

/**
 * What an upgrade does in a fight that no stat says. Each part gets the level that the
 * family has it at. What it strikes by itself is a "find", and no trick hears of that,
 * or two of them could go on for ever.
 */
export type Trick = Readonly<{
  /** Once, as a run begins. */
  begins?: (run: Run, level: number) => void
  /** In each step, before the blows of the hero. */
  step?: (run: Run, level: number) => void
  /** In each step, once all has moved and hit: `run.events` tells what happened. */
  hear?: (run: Run, level: number) => void
  /** How many times as much this blow takes. The foe is as it was before it. */
  blow?: (run: Run, blow: Readonly<Blow>, level: number) => number
  /** It has landed. The foe may be about to fall by it. */
  hit?: (run: Run, blow: Readonly<Blow>, level: number) => void
  felled?: (run: Run, foe: Foe, level: number) => void
  /** This is about to hurt the hero. Tells whether it is stopped. */
  meets?: (run: Run, harm: Harm, level: number) => boolean
  /** This would have hurt the hero, who has dashed through it. */
  slipped?: (run: Run, harm: Harm, level: number) => void
  /** The hero has lost so much health. */
  hurt?: (run: Run, lost: number, level: number) => void
}>

/**
 * What a trick keeps in a run, as plain data. It is made when it is first asked for, by
 * the rules or by whoever draws it.
 */
export const memoryOf =
  <State extends object>(name: UpgradeName, create: () => State) =>
  ({ tricks }: Pick<Run, "tricks">): State => {
    tricks[name] ??= create()
    return tricks[name] as State
  }

/** One of these for each level. */
export const at = <Value>(level: number, values: readonly Value[]): Value =>
  values[Math.min(level, values.length) - 1]

export const isByKnack = ({ kind, isOfKnack }: Readonly<Blow>): boolean =>
  kind === "knack" || isOfKnack === true
