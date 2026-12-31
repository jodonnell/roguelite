import { clapper } from "./clapper"
import type { Weapon } from "./weapon"
import { weathercock } from "./weathercock"
import { woodpecker } from "./woodpecker"

/** Every weapon that can be found. */
export const weapons = {
  clapper,
  weathercock,
  woodpecker,
} satisfies Record<string, Weapon>

export type WeaponName = keyof typeof weapons
