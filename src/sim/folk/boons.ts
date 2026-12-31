import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Stats } from "@/src/sim/stats"
import type { Boon } from "./folk"

/** These are only ever whole. */
const WHOLE: readonly Boon["stat"][] = ["health", "dashRest"]

const change = (stats: Stats, { stat, times = 1, plus = 0 }: Boon) => {
  const was = stats[stat]
  // What can't be done yet begins with `plus`, and is only made better after that.
  const isFloat = stat === "floatSpeed"
  const now = isFloat && was !== null ? was * times : (was ?? 0) * times + plus
  stats[stat] = WHOLE.includes(stat) ? Math.max(1, Math.round(now)) : now
}

/** If the run was given other stats, what the folk gave changes those as well. */
export const keepBoons = (run: Run) => {
  const { folk, stats, hero } = run
  if (folk.changed === stats) return
  folk.changed = stats
  for (const boon of folk.boons) change(stats, boon)
  hero.health = Math.min(hero.health, stats.health)
}

/** Gives the hero something that lasts until it falls. Tells how that changes its health. */
export const giveBoon = (run: Run, boon: Boon): number => {
  const { folk, stats, hero } = run
  keepBoons(run)
  const { health } = hero
  const most = stats.health
  folk.boons.push(boon)
  change(stats, boon)
  const more = Math.max(0, stats.health - most)
  hero.health = Math.min(stats.health, health + more)
  return hero.health - health
}

/** Has so many blows taken for the hero, by moths that fly with it. */
export const giveWards = ({ folk, hero }: Run, count: number) => {
  folk.wards += count
  hero.moths += count
}

/** Leaves every lord of the castle only this part of its health. */
export const weakenLords = ({ rooms }: Run, part: number) => {
  for (const foe of rooms.flatMap(({ foes }) => foes)) {
    if (kindOf(foe.kind).isBoss) foe.health = Math.ceil(foe.health * part)
  }
}
