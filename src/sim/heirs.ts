import { applyBoons, type DeedName, namesFrom } from "./deeds"
import { type HeroName, heroes } from "./heroes"
import type { Ancestor } from "./legacy"
import { FIRST_NAMES, LAST_NAMES } from "./names"
import { type QuirkName, quirks, quirksOf } from "./quirks"
import { draw, type Keeper, pick } from "./random"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { type Likeness, tellOf } from "./tales"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"
import type { Upgrade } from "./upgrades/upgrade"
import { type WeaponName, weapons } from "./weapons"
import { wield } from "./weapons/wield"

export type Heir = Readonly<{
  name: string
  hero: HeroName
  quirk: QuirkName
  /** Some heirs of an old family have two. */
  second?: QuirkName
  /** A line about it and those before it. */
  tale?: string
}>

/** Whoever draws the heirs, and the family that they are born into. */
type Family = Keeper & Readonly<{ family?: readonly Ancestor[] }>

const HEIRS = 3
/** One in this many takes after somebody. The first asked is the last's child. */
const TAKES_AFTER = 2
/** From so many who went before on, one in a few heirs has two quirks. */
const OLD_FAMILY = 5
const HAS_SECOND = 3
/** No name comes again before so many others were seen. */
const REMEMBERED = 20

const lastNameOf = ({ name }: Heir) => name.split(" ").slice(1).join(" ")

/**
 * Draws a few heirs that have nothing in common with each other, though some have
 * something of those who went before them, and some are named after what the family
 * has done.
 */
export const drawHeirs = (
  keeper: Family,
  deeds: readonly DeedName[] = [],
): Heir[] => {
  const { family = [] } = keeper
  const firstNames = [...FIRST_NAMES, ...namesFrom(deeds, "first")]
  const lastNames = [...LAST_NAMES, ...namesFrom(deeds, "last")]
  const last = family.at(-1)
  const heirs: Heir[] = []
  const recent = family.slice(-REMEMBERED)
  const used: string[] = recent.map(({ name }) => name.split(" ")[0])
  // Who has the name of somebody from the family takes after that one.
  const taken = recent.map(lastNameOf)
  const otherNames = lastNames.filter((name) => !taken.includes(name))
  const isNew = (item: string) => !used.includes(item)
  const pickNew = <Item extends string>(items: readonly Item[]) =>
    pick(keeper, items.filter(isNew))

  for (let i = 0; i < HEIRS; i += 1) {
    const isLike = last && draw(keeper, TAKES_AFTER) === 0
    const likeness = isLike
      ? likenessTo(keeper, i === 0 ? last : pick(keeper, family), isNew)
      : null
    const hero =
      likeness?.in === "hero"
        ? likeness.of.hero
        : pickNew(Object.keys(heroes) as HeroName[])
    used.push(hero)
    const quirk =
      likeness?.in === "quirk"
        ? likeness.of.quirk
        : pickNew(Object.keys(quirks) as QuirkName[])
    used.push(quirk)
    const isOdder =
      family.length >= OLD_FAMILY && draw(keeper, HAS_SECOND) === 0
    const second = isOdder
      ? pickNew(Object.keys(quirks) as QuirkName[])
      : undefined
    const first = pickNew(firstNames)
    const surname = likeness ? lastNameOf(likeness.of) : pickNew(otherNames)
    used.push(first, surname)
    if (second) used.push(second)
    const told = heirs.map(({ tale }) => tale ?? "")
    heirs.push({
      name: `${first} ${surname}`,
      hero,
      quirk,
      ...(second && { second }),
      tale: tellOf(keeper, { hero, quirk }, last, likeness ?? undefined, told),
    })
  }
  return heirs
}

/** What an heir can have of an elder that none of the others has yet. */
const likenessTo = (
  keeper: Keeper,
  of: Ancestor,
  isNew: (item: string) => boolean,
): Likeness | null => {
  if (!isNew(lastNameOf(of))) return null
  const ways = (["hero", "quirk"] as const).filter((way) => isNew(of[way]))
  return ways.length > 0 ? { of, in: pick(keeper, ways) } : null
}

/**
 * What an heir is good and bad at: its hero's stats, changed by the
 * upgrades, by what the family has done and by its quirks. The weapon is one that it has found, or null for the
 * one that it sets out with.
 */
export const statsOf = (
  heir: Heir,
  levels: Levels,
  weapon: WeaponName | null = null,
  deeds: readonly DeedName[] = [],
): Stats => {
  const kind = heroes[heir.hero]
  const stats: Stats = weapon ? wield(kind, weapons[weapon]) : { ...kind.stats }
  // Always in the same order, whichever was bought first.
  for (const name of Object.keys(upgrades) as UpgradeName[]) {
    const { onlyFor, change }: Upgrade = upgrades[name]
    const level = levels[name] ?? 0
    if (level > 0 && (onlyFor ?? heir.hero) === heir.hero) change(stats, level)
  }
  applyBoons(stats, deeds, heir.hero)
  for (const { change } of quirksOf(heir)) change?.(stats)
  return stats
}

/**
 * What the hero of a run is by itself, whatever it has found. A knack is as strong
 * as this, so that a weapon makes it neither stronger nor weaker.
 */
export const ownStats = ({ weapon, stats, heir, levels }: Run): Stats =>
  weapon ? statsOf(heir, levels) : stats
