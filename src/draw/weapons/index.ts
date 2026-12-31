import type { WeaponName } from "@/src/sim/weapons"
import { chandelier } from "./chandelier"
import { clapper } from "./clapper"
import { ladle } from "./ladle"
import { pancake } from "./pancake"
import { pretzel } from "./pretzel"
import { steeple } from "./steeple"
import type { WeaponLook } from "./weapon"
import { weathercock } from "./weathercock"
import { woodpecker } from "./woodpecker"

export const weaponLooks: Readonly<Record<WeaponName, WeaponLook>> = {
  chandelier,
  clapper,
  ladle,
  pancake,
  pretzel,
  steeple,
  weathercock,
  woodpecker,
}
