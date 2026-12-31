import type { Foe } from "@/src/sim/foes/foe"
import { countOf, type SetName, setNames, SOME } from "@/src/sim/gear"
import type { Run } from "@/src/sim/state"
import { smallHours } from "./smallHours"
import { lamplighter } from "./lamplighter"
import { lastFair } from "./lastFair"
import { latePost } from "./latePost"
import { nightPorter } from "./nightPorter"
import type { Power } from "./power"
import { sundayBell } from "./sundayBell"

/** What each set does in a fight. */
const powerOf = (set: SetName): Power =>
  ({
    nightPorter,
    latePost,
    sundayBell,
    lamplighter,
    lastFair,
    smallHours,
  })[set]

/** The sets that do something now, and how much of each is worn. */
const awake = ({ gear }: Run) =>
  setNames
    .map((set) => ({ set, count: countOf(gear.worn, set) }))
    .filter(({ count }) => count >= SOME)
    .map(({ set, count }) => ({ power: powerOf(set), count }))

export const stepPowers = (run: Run) => {
  if (run.ending) return
  for (const { power, count } of awake(run)) power.step?.(run, count)
}

/** What a blow of the hero's takes, with what the sets make of it. */
export const strengthen = (run: Run, foe: Foe, damage: number): number => {
  run.gear.powers.hasStruck = true
  return awake(run).reduce(
    (sum, { power, count }) => sum * (power.blow?.(run, foe, count) ?? 1),
    damage,
  )
}

/** Whether a set takes a hit that would have hurt the hero. */
export const takesHit = (run: Run): boolean =>
  awake(run).some(({ power, count }) => power.takes?.(run, count) ?? false)

/** What a hit still takes from the hero. */
export const sparedOf = (run: Run, lost: number): number =>
  awake(run).reduce(
    (left, { power, count }) => power.spare?.(run, left, count) ?? left,
    lost,
  )

export const hearPowers = (run: Run) => {
  for (const { power, count } of awake(run)) power.hear?.(run, count)
  run.gear.powers.hasStruck = false
}
