import type { Foe } from "@/src/sim/foes/foe"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"

/*
 * What the hunter has in its belly: the gold of all heirs of the family that it has
 * felled, and what it found of the others: see `heaps.ts`. It is kept from one heir to the next, until one of them takes it back.
 */

/** One that it felled, and how much this one had on it. */
export type Keepsake = Readonly<{ hero: HeroName; name: string; gold: number }>

/** It is never changed in place. */
export type Hoard = Readonly<{
  /** The gold of the family that it holds now. */
  gold: number
  /** Whose things it wears: those it felled since it was last beaten, the newest last. */
  kept: readonly Keepsake[]
  /** How much it has learned from them, from 0 to `MOST_CUNNING`. */
  cunning: number
  /** How many it ever felled, and how much of the family's gold it ever got. */
  felled: number
  taken: number
  /** Who has taken something back, and how much. */
  returned: readonly Readonly<{ name: string; gold: number }>[]
}>

export const NO_HOARD: Hoard = {
  gold: 0,
  kept: [],
  cunning: 0,
  felled: 0,
  taken: 0,
  returned: [],
}

/** It learns no more from heirs after this many. */
export const MOST_CUNNING = 6

/** What it can do by now: see `foes/vespergilt.ts`. */
export const cunningOf = ({ hoard }: Pick<Foe, "hoard">): number =>
  hoard?.cunning ?? 0

/** What it holds once it has felled one more. */
export const takeFrom = (hoard: Hoard, heir: Keepsake): Hoard => ({
  ...hoard,
  gold: hoard.gold + heir.gold,
  kept: [...hoard.kept, heir],
  cunning: Math.min(MOST_CUNNING, hoard.cunning + 1),
  felled: hoard.felled + 1,
  taken: hoard.taken + heir.gold,
})

/** What it holds with gold that it has only found. It learns nothing by that. */
export const addTo = (hoard: Hoard, gold: number): Hoard => ({
  ...hoard,
  gold: hoard.gold + gold,
  taken: hoard.taken + gold,
})

/** And once somebody has beaten it: nothing, and it has lost some of its nerve. */
const emptiedBy = (hoard: Hoard, name: string): Hoard => ({
  ...hoard,
  gold: 0,
  kept: [],
  cunning: Math.max(0, hoard.cunning - 1),
  returned:
    hoard.gold > 0
      ? [...hoard.returned, { name, gold: hoard.gold }]
      : hoard.returned,
})

/** Such a part of the family's gold comes loose whenever it is driven off. */
const LOOSE = 0.1

/** It lets go of a part of what it holds, and keeps the rest. Tells how much that was. */
export const loosenHoard = (run: Run): number => {
  const { hoard, heir } = run
  const gold = Math.ceil(hoard.gold * LOOSE)
  if (gold === 0) return 0
  const returned = [...hoard.returned, { name: heir.name, gold }]
  setHoard(run, { ...hoard, gold: hoard.gold - gold, returned })
  return gold
}

/** It itself knows what it holds, too: one sees it, and has to fear it. */
export const setHoard = (run: Run, hoard: Hoard) => {
  run.hoard = hoard
  if (run.hunter) run.hunter.foe.hoard = hoard
}

const hasFelled = ({ ending, felledBy }: Run) =>
  ending === "fallen" &&
  felledBy?.type === "foe" &&
  felledBy.kind === "vespergilt"

/** Has it take the purse of whoever it has just felled, but for what gets home from any. */
export const takePurse = (run: Run) => {
  const { hunter } = run
  if (!hunter || hunter.hasPurse || !hasFelled(run)) return
  hunter.hasPurse = true
  const { heir, hero, stats } = run
  const home = Math.floor(run.gold * stats.homeShare)
  const gold = run.gold - home
  const one = { hero: heir.hero, name: heir.name, gold }
  setHoard(run, takeFrom(run.hoard, one))
  run.gold = home
  const y = hero.y - hero.height / 2
  run.events.push({ type: "hunter", what: "takes", x: hero.x, y, gold })
}

/** All of it comes out again. Tells how much that was. */
export const openHoard = (run: Run): number => {
  const { gold } = run.hoard
  setHoard(run, emptiedBy(run.hoard, run.heir.name))
  return gold
}
