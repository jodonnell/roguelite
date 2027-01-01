import type { HeroName } from "@/src/sim/heroes"
import { type WeaponName, weapons } from "./index"
import type { Weapon } from "./weapon"

const names = Object.keys(weapons) as WeaponName[]
export const weaponOf = (name: WeaponName): Weapon => weapons[name]
export const tierOf = (name: WeaponName): number => weaponOf(name).tier ?? 0

/** What only this hero can use, beside its own weapon: what is found first comes first. */
export const weaponsOf = (hero: HeroName): WeaponName[] =>
  names
    .filter((name) => weaponOf(name).hero === hero)
    .sort((a, b) => tierOf(a) - tierOf(b))

/** All that somebody can use. */
export const ownedWeapons = names.filter((name) => weaponOf(name).hero)
