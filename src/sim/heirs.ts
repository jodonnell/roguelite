import { almanacFor, MANY_GONE } from "./almanac"
import { type HeroName, heroes } from "./heroes"
import { type QuirkName, quirks } from "./quirks"
import type { Quirk } from "./quirks/quirk"
import { type Keeper, pick } from "./random"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"
import type { Upgrade } from "./upgrades/upgrade"
import { type WeaponName, weapons } from "./weapons"
import { wield } from "./weapons/wield"

export type Heir = Readonly<{ name: string; hero: HeroName; quirk: QuirkName }>

const HEIRS = 3

const FIRST_NAMES = [
  "Barnaby",
  "Clover",
  "Edda",
  "Fennel",
  "Hob",
  "Isolde",
  "Linnet",
  "Maud",
  "Oda",
  "Osric",
  "Perrin",
  "Quill",
  "Rowan",
  "Tansy",
  "Tobias",
  "Wren",
]
const LAST_NAMES = [
  "Ashwick",
  "Candlewright",
  "Dogear",
  "Halfpenny",
  "Inkthumb",
  "Larkspire",
  "Mossgrave",
  "Pagewell",
  "Quarto",
  "Thistledown",
  "Underbell",
  "Vellum",
]

/**
 * Draws a few heirs that have nothing in common, once so many have gone before.
 * Whoever is new to the family is one of them.
 */
export const drawHeirs = (keeper: Keeper, gone = MANY_GONE): Heir[] => {
  const { has, isNew } = almanacFor(gone)
  const heirs: Heir[] = []
  const pickNew = <Item>(items: readonly Item[], used: readonly unknown[]) =>
    pick(
      keeper,
      items.filter((item) => !used.includes(item)),
    )
  const used: string[] = []
  /** Whoever is new comes first, and then any that is open. */
  const pickOpen = <Name extends string>(
    names: readonly Name[],
    isOpen: (name: Name) => boolean,
    isFresh: (name: Name) => boolean,
  ) => {
    const open = names.filter((name) => isOpen(name) && !used.includes(name))
    const fresh = open.filter(isFresh)
    return pick(keeper, fresh.length > 0 ? fresh : open)
  }
  for (let i = 0; i < HEIRS; i += 1) {
    const hero = pickOpen(
      Object.keys(heroes) as HeroName[],
      (name) => has("hero", name),
      (name) => isNew("hero", name),
    )
    const quirk = pickOpen(
      Object.keys(quirks) as QuirkName[],
      (name) => has("quirk", name),
      (name) => isNew("quirk", name),
    )
    const first = pickNew(FIRST_NAMES, used)
    const last = pickNew(LAST_NAMES, used)
    used.push(hero, quirk, first, last)
    heirs.push({ name: `${first} ${last}`, hero, quirk })
  }
  return heirs
}

/**
 * What an heir is good and bad at: its hero's stats, changed by the
 * upgrades and by its quirk. The weapon is one that it has found, or null for the
 * one that it sets out with.
 */
export const statsOf = (
  { hero, quirk }: Heir,
  levels: Levels,
  weapon: WeaponName | null = null,
): Stats => {
  const kind = heroes[hero]
  const stats: Stats = weapon ? wield(kind, weapons[weapon]) : { ...kind.stats }
  // Always in the same order, whichever was bought first.
  for (const name of Object.keys(upgrades) as UpgradeName[]) {
    const { onlyFor, change }: Upgrade = upgrades[name]
    const level = levels[name] ?? 0
    if (level > 0 && (onlyFor ?? hero) === hero) change(stats, level)
  }
  const { change }: Quirk = quirks[quirk]
  change?.(stats)
  return stats
}

/**
 * What the hero of a run is by itself, whatever it has found. A knack is as strong
 * as this, so that a weapon makes it neither stronger nor weaker.
 */
export const ownStats = ({ weapon, stats, heir, levels }: Run): Stats =>
  weapon ? statsOf(heir, levels) : stats
