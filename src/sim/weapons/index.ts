import { clapper } from "./clapper"
import type { Weapon } from "./weapon"
import { weathercock } from "./weathercock"

/** Every weapon that can be found. */
export const weapons = {
  clapper,
  weathercock,
} satisfies Record<string, Weapon>

export type WeaponName = keyof typeof weapons
