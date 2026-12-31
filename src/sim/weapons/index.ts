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
import type { Weapon } from "./weapon"
import { weathercock } from "./weathercock"
import { woodpecker } from "./woodpecker"

/** Every weapon that can be found. */
export const weapons = {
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
} satisfies Record<string, Weapon>

export type WeaponName = keyof typeof weapons
