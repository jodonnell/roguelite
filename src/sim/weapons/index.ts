import type { Weapon } from "./weapon"
import { weathercock } from "./weathercock"

/** Every weapon that can be found. */
export const weapons = {
  weathercock,
} satisfies Record<string, Weapon>

export type WeaponName = keyof typeof weapons
