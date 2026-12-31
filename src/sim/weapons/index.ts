import { clapper } from "./clapper"
import { pretzel } from "./pretzel"
import { steeple } from "./steeple"
import type { Weapon } from "./weapon"
import { weathercock } from "./weathercock"
import { woodpecker } from "./woodpecker"

/** Every weapon that can be found. */
export const weapons = {
  clapper,
  pretzel,
  steeple,
  weathercock,
  woodpecker,
} satisfies Record<string, Weapon>

export type WeaponName = keyof typeof weapons
