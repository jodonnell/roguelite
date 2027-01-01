import type { HeroName } from "@/src/sim/heroes"
import { type WeaponName, weapons } from "./index"
import type { Weapon } from "./weapon"

export const weaponNames = Object.keys(weapons) as WeaponName[]
export const weaponOf = (name: WeaponName): Weapon => weapons[name]
export const tierOf = (name: WeaponName): number => weaponOf(name).tier

/** What only this hero can use, beside its own weapon: what is found first comes first. */
export const weaponsOf = (hero: HeroName): WeaponName[] =>
  weaponNames
    .filter((name) => weaponOf(name).hero === hero)
    .sort((a, b) => tierOf(a) - tierOf(b))
