import type { Stats } from "@/src/sim/stats"
import type { HeroName } from "@/src/sim/heroes"
import { candlelight } from "./candlelight"
import type { Deed } from "./deed"
import { fights } from "./fights"
import { follies } from "./follies"
import { household } from "./household"
import { journeys } from "./journeys"
import { lords } from "./lords"
import { wins } from "./wins"

/** Every deed there is, in the order of the chronicle. Each file has one kind. */
const deeds = {
  ...wins,
  ...lords,
  ...journeys,
  ...fights,
  ...candlelight,
  ...household,
  ...follies,
}

export type DeedName = keyof typeof deeds

export const deedNames = Object.keys(deeds) as DeedName[]
export const deedOf = (name: DeedName): Deed => deeds[name]
export const isFolly = (name: DeedName): boolean => name in follies

/** Lets each boon that these deeds have brought change the stats of a hero. */
export const applyBoons = (
  stats: Stats,
  done: readonly DeedName[],
  hero: HeroName,
) => {
  // Always in the same order, whichever was done first.
  for (const name of deedNames) {
    const { reward } = deedOf(name)
    if (reward.type !== "boon" || !done.includes(name)) continue
    if ((reward.onlyFor ?? hero) === hero) reward.change(stats)
  }
}

/** The names that deeds have brought into the family. */
export const namesFrom = (
  done: readonly DeedName[],
  type: "first" | "last",
): string[] =>
  done.flatMap((name) => {
    const { reward } = deedOf(name)
    return reward.type === type ? [reward.name] : []
  })
