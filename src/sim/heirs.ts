import { applyBoons, type DeedName, namesFrom } from "./deeds"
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
 * Draws a few heirs that have nothing in common. Some are named after what the family
 * has done.
 */
export const drawHeirs = (
  keeper: Keeper,
  deeds: readonly DeedName[] = [],
): Heir[] => {
  const firstNames = [...FIRST_NAMES, ...namesFrom(deeds, "first")]
  const lastNames = [...LAST_NAMES, ...namesFrom(deeds, "last")]
  const heirs: Heir[] = []
  const pickNew = <Item>(items: readonly Item[], used: readonly unknown[]) =>
    pick(
      keeper,
      items.filter((item) => !used.includes(item)),
    )
  const used: string[] = []
  for (let i = 0; i < HEIRS; i += 1) {
    const hero = pickNew(Object.keys(heroes) as HeroName[], used)
    const quirk = pickNew(Object.keys(quirks) as QuirkName[], used)
    const first = pickNew(firstNames, used)
    const last = pickNew(lastNames, used)
    used.push(hero, quirk, first, last)
    heirs.push({ name: `${first} ${last}`, hero, quirk })
  }
  return heirs
}

/**
 * What an heir is good and bad at: its hero's stats, changed by the
 * upgrades, by what the family has done and by its quirk. The weapon is one that it has found, or null for the
 * one that it sets out with.
 */
export const statsOf = (
  { hero, quirk }: Heir,
  levels: Levels,
  weapon: WeaponName | null = null,
  deeds: readonly DeedName[] = [],
): Stats => {
  const kind = heroes[hero]
  const stats: Stats = weapon ? wield(kind, weapons[weapon]) : { ...kind.stats }
  // Always in the same order, whichever was bought first.
  for (const name of Object.keys(upgrades) as UpgradeName[]) {
    const { onlyFor, change }: Upgrade = upgrades[name]
    const level = levels[name] ?? 0
    if (level > 0 && (onlyFor ?? hero) === hero) change(stats, level)
  }
  applyBoons(stats, deeds, hero)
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
