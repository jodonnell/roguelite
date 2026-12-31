import type { WeaponName } from "@/src/sim/weapons"
import { bolster } from "./bolster"
import { broom } from "./broom"
import { chandelier } from "./chandelier"
import { clapper } from "./clapper"
import { dachshund } from "./dachshund"
import { fiddle } from "./fiddle"
import { ladle } from "./ladle"
import { pancake } from "./pancake"
import { pretzel } from "./pretzel"
import { quill } from "./quill"
import { steeple } from "./steeple"
import type { WeaponLook } from "./weapon"
import { weathercock } from "./weathercock"
import { woodpecker } from "./woodpecker"

export const weaponLooks: Readonly<Record<WeaponName, WeaponLook>> = {
  bolster,
  broom,
  chandelier,
  clapper,
  dachshund,
  fiddle,
  ladle,
  pancake,
  pretzel,
  quill,
  steeple,
  weathercock,
  woodpecker,
}
