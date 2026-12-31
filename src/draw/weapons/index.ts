import type { WeaponName } from "@/src/sim/weapons"
import { clapper } from "./clapper"
import { ladle } from "./ladle"
import { pretzel } from "./pretzel"
import { steeple } from "./steeple"
import type { WeaponLook } from "./weapon"
import { weathercock } from "./weathercock"
import { woodpecker } from "./woodpecker"

export const weaponLooks: Readonly<Record<WeaponName, WeaponLook>> = {
  clapper,
  ladle,
  pretzel,
  steeple,
  weathercock,
  woodpecker,
}
