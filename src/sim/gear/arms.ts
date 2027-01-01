import type { HeroName } from "@/src/sim/heroes"
import { draw, type Keeper } from "@/src/sim/random"
import type { Levels } from "@/src/sim/upgrades"
import { isAtHome } from "@/src/sim/upgrades/tree"
import type { WeaponName } from "@/src/sim/weapons"
import { weaponNames, tierOf, weaponOf } from "@/src/sim/weapons/rack"
import type { Item } from "./index"
import { PRICES } from "./wardrobe"

/*
 * The weapons of a family. Each can be used by one hero alone. They are found and made as
 * gear is, but there is only one of each, as none is better than another.
 */

/** The blueprint of a weapon, which is always of the same tier. */
export type WeaponPrint = Readonly<{ weapon: WeaponName; tier: number }>
/** Any blueprint. */
export type Print = Item | WeaponPrint
export const isOfWeapon = (print: Print): print is WeaponPrint =>
  "weapon" in print

export type Arms = {
  /** The blueprints that came home. */
  prints: WeaponName[]
  /** What was made. */
  has: WeaponName[]
  /** What the next ringer of each kind sets out with, if not with its own. */
  held: Partial<Record<HeroName, WeaponName>>
}

export const createArms = (): Arms => ({ prints: [], has: [], held: {} })

type Buyer = { gold: number; arms: Arms }

export const weaponPrice = (name: WeaponName): number => PRICES[tierOf(name)]

/** Whether it only waits to be paid for. */
export const isToMake = ({ prints, has }: Arms, name: WeaponName): boolean =>
  prints.includes(name) && !has.includes(name)

/** What there is enough gold for now, each taken alone. */
export const affordableWeapons = ({ gold, arms }: Buyer): WeaponName[] =>
  weaponNames.filter(
    (name) => isToMake(arms, name) && weaponPrice(name) <= gold,
  )

/** Has one made, if there is gold enough, and puts it into the hand of its hero. */
export const buyWeapon = (buyer: Buyer, name: WeaponName): boolean => {
  if (!affordableWeapons(buyer).includes(name)) return false
  buyer.gold -= weaponPrice(name)
  buyer.arms.has.push(name)
  return takeWeapon(buyer.arms, name)
}

/** Has its hero set out with it from now on. */
export const takeWeapon = ({ has, held }: Arms, name: WeaponName): boolean => {
  const { hero } = weaponOf(name)
  if (!has.includes(name)) return false
  held[hero] = name
  return true
}

/** Has a hero set out with what it always had. */
export const takeOwn = ({ held }: Arms, hero: HeroName) => {
  delete held[hero]
}

/** What a ringer of this kind sets out with, or null for its own. */
export const weaponFor = ({ held }: Arms, hero: HeroName): WeaponName | null =>
  held[hero] ?? null

/** Brings home those that a ringer has carried. */
export const bringArmsHome = (arms: Arms, brought: readonly Print[]) => {
  const names = brought.filter(isOfWeapon).map(({ weapon }) => weapon)
  arms.prints = [...new Set([...arms.prints, ...names])]
}

/**
 * One blueprint of gear in so many shakes one of a weapon loose as it is taken. Few get
 * home with one at all, so it can't be much rarer.
 */
const ODDS = 2
/** How much likelier one is for the hero that is there. */
const OWN = 2

type Finder = Readonly<{
  part: number
  hero: HeroName
  levels: Levels
  /** Those that the family or this run has already. */
  known: readonly WeaponName[]
}>

/**
 * Draws the blueprint of a weapon, or mostly none: one that the family lacks, for a hero
 * that it has, and that is to be found in this part or before it.
 */
export const drawWeapon = (
  keeper: Keeper,
  { part, hero, levels, known }: Finder,
): WeaponPrint | null => {
  if (draw(keeper, ODDS) !== 0) return null
  const from = weaponNames
    .filter((name) => !known.includes(name) && tierOf(name) <= part)
    .flatMap((name) => {
      const { hero: of } = weaponOf(name)
      if (!of || !isAtHome(levels, of)) return []
      return Array<WeaponName>(of === hero ? OWN : 1).fill(name)
    })
  if (from.length === 0) return null
  const weapon = from[draw(keeper, from.length)]
  return { weapon, tier: tierOf(weapon) }
}
