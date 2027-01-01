import { applyBoons, type DeedName, namesFrom } from "./deeds"
import { wear, type Worn } from "./gear"
import { almanacFor, MANY_GONE } from "./almanac"
import { type HeroName, heroes } from "./heroes"
import type { Ancestor } from "./legacy"
import { FIRST_NAMES, LAST_NAMES } from "./names"
import { type QuirkName, quirks, quirksOf } from "./quirks"
import { draw, type Keeper, pick } from "./random"
import type { Run } from "./state"
import { kindOf } from "./stepFoes"
import type { Stats } from "./stats"
import { BORN, beginWeak, putMightIn, type Strength } from "./strength"
import { type Likeness, tellOf } from "./tales"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"
import { heroOf, isAtHome } from "./upgrades/tree"
import type { Upgrade } from "./upgrades/upgrade"
import { type WeaponName, weapons } from "./weapons"
import type { Weapon } from "./weapons/weapon"
import { layDown, wield } from "./weapons/wield"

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
type Family = Keeper &
  Readonly<{
    family?: readonly Ancestor[]
    /** What it has bought. If it isn't said, all kinds of heirs are born into it. */
    levels?: Levels
  }>

const HEIRS = 3
/** One in this many takes after somebody. The first asked is the last's child. */
const TAKES_AFTER = 2
/** From so many who went before on, one in a few heirs has two quirks. */
const OLD_FAMILY = 5
const HAS_SECOND = 3
/** Until so many heirs have met a lord, the last one's hero is offered again. */
const LEARNING = 2
/** No name comes again before so many others were seen. */
const REMEMBERED = 20

const lastNameOf = ({ name }: Heir) => name.split(" ").slice(1).join(" ")

/** Whether an heir has got as far as to the lord of a part. */
const hasMetLord = ({ hasWon, lords = 0, part = 0, felledBy }: Ancestor) =>
  hasWon ||
  lords > 0 ||
  part > 0 ||
  (felledBy?.type === "foe" && !!kindOf(felledBy.kind).isBoss)

/**
 * The hero that the family has only just learned, which it can go on with as long as it
 * is new to all of this.
 */
const learnedBy = (family: readonly Ancestor[]): HeroName | null =>
  family.filter(hasMetLord).length < LEARNING
    ? (family.at(-1)?.hero ?? null)
    : null

/**
 * Draws a few heirs that have nothing in common with each other, though some have
 * something of those who went before them, and some are named after what the family
 * has done. Whoever is new to the family is one of them. The first is of the hero that
 * the last one was, until the family knows its way.
 */
export const drawHeirs = (
  keeper: Family,
  gone = keeper.family?.length ?? MANY_GONE,
  deeds: readonly DeedName[] = [],
): Heir[] => {
  const { family = [], levels } = keeper
  const firstNames = [...FIRST_NAMES, ...namesFrom(deeds, "first")]
  const lastNames = [...LAST_NAMES, ...namesFrom(deeds, "last")]
  // The very first isn't drawn: see `firstCastle.ts`.
  const { has, isNew: isFresh } = almanacFor(Math.max(1, gone))
  const last = family.at(-1)
  const learned = learnedBy(family)
  const heirs: Heir[] = []
  const recent = family.slice(-REMEMBERED)
  const used: string[] = recent.map(({ name }) => name.split(" ")[0])
  // Who has the name of somebody from the family takes after that one.
  const taken = recent.map(lastNameOf)
  const otherNames = lastNames.filter((name) => !taken.includes(name))
  const isNew = (item: string) => !used.includes(item)
  const pickNew = <Item extends string>(items: readonly Item[]) =>
    pick(keeper, items.filter(isNew))
  const open = {
    hero: (Object.keys(heroes) as HeroName[]).filter(
      (one) => !levels || isAtHome(levels, one),
    ),
    quirk: (Object.keys(quirks) as QuirkName[]).filter((one) =>
      has("quirk", one),
    ),
  }
  const freshOf = {
    // Whoever has just hatched, and those that nobody has been so far.
    hero: () =>
      open.hero.filter(
        (one) =>
          !!levels && !family.some(({ hero }) => hero === one) && isNew(one),
      ),
    quirk: () =>
      open.quirk.filter((one) => isFresh("quirk", one) && isNew(one)),
  }
  /** What has just opened comes first, and then any that is open. */
  const pickHero = () =>
    pickNew(freshOf.hero().length > 0 ? freshOf.hero() : open.hero)
  const pickQuirk = () =>
    pickNew(freshOf.quirk().length > 0 ? freshOf.quirk() : open.quirk)

  for (let i = 0; i < HEIRS; i += 1) {
    const isLike = last && draw(keeper, TAKES_AFTER) === 0
    // Nobody takes after an elder in what the last heirs are needed to show.
    const isFree = (way: "hero" | "quirk") => freshOf[way]().length < HEIRS - i
    const likeness = isLike
      ? likenessTo(keeper, i === 0 ? last : pick(keeper, family), isNew, isFree)
      : null
    const isAgain = i === 0 && learned !== null
    const hero = isAgain
      ? learned
      : likeness?.in === "hero"
        ? likeness.of.hero
        : pickHero()
    used.push(hero)
    const quirk = likeness?.in === "quirk" ? likeness.of.quirk : pickQuirk()
    used.push(quirk)
    const isOdder =
      family.length >= OLD_FAMILY && draw(keeper, HAS_SECOND) === 0
    const second = isOdder
      ? pickNew(open.quirk.filter((one) => !isFresh("quirk", one)))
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
  isFree: (way: "hero" | "quirk") => boolean,
): Likeness | null => {
  if (!isNew(lastNameOf(of))) return null
  const ways = (["hero", "quirk"] as const).filter(
    (way) => isNew(of[way]) && isFree(way),
  )
  return ways.length > 0 ? { of, in: pick(keeper, ways) } : null
}

/** How far an upgrade has come for an heir: that of another hero is none to it. */
export const levelFor = (
  heir: Pick<Heir, "hero">,
  levels: Levels,
  name: UpgradeName,
): number =>
  (heroOf(name) ?? heir.hero) === heir.hero ? (levels[name] ?? 0) : 0

/** What changes an heir's stats, beside what its family has bought. */
export type Outfit = Readonly<{
  /** Another than the one that it sets out with, as in `Run`. */
  weapon?: WeaponName | null
  worn?: Worn
  /** What the family has done, or as much of it as counts now. */
  deeds?: readonly DeedName[]
  /** How strong the first of a family is, which only tests change. */
  born?: Strength
}>

/** What an heir is good and bad at: its hero's stats, and all that changes them. */
export const statsOf = (
  heir: Heir,
  levels: Levels,
  { weapon = null, worn = {}, deeds = [], born = BORN }: Outfit = {},
): Stats => {
  const kind = heroes[heir.hero]
  const stats: Stats = weapon ? wield(kind, weapons[weapon]) : { ...kind.stats }
  beginWeak(stats, born)
  // Always in the same order, whichever was bought first.
  for (const name of Object.keys(upgrades) as UpgradeName[]) {
    const { change }: Upgrade = upgrades[name]
    const level = levelFor(heir, levels, name)
    if (level > 0) change?.(stats, level)
  }
  putMightIn(stats)
  applyBoons(stats, deeds, heir.hero)
  wear(stats, worn)
  for (const { change } of quirksOf(heir)) change?.(stats)
  return stats
}

/** What the hero of a run is with all that it holds and wears now. */
export const freshStats = ({ heir, levels, weapon, gear, deeds }: Run): Stats =>
  statsOf(heir, levels, { weapon, worn: gear.worn, deeds: deeds.boons })

/**
 * What the hero of a run is by itself, whatever it has found. A knack is as strong
 * as this, so that a weapon makes it neither stronger nor weaker.
 */
export const ownStats = ({ weapon, stats, heir, levels }: Run): Stats => {
  if (!weapon) return stats
  const { change }: Weapon = weapons[weapon]
  if (!change) return statsOf(heir, levels)
  return layDown(heroes[heir.hero], weapons[weapon], stats)
}
