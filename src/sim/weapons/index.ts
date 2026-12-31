import { chandelier } from "./chandelier"
import { clapper } from "./clapper"
import { dachshund } from "./dachshund"
import { fiddle } from "./fiddle"
import { ladle } from "./ladle"
import { pancake } from "./pancake"
import { pretzel } from "./pretzel"
import { sloth } from "./sloth"
import { steeple } from "./steeple"
import { suitcase } from "./suitcase"
import type { Weapon } from "./weapon"
import { weathercock } from "./weathercock"
import { woodpecker } from "./woodpecker"

/** Every weapon that can be found. */
export const weapons = {
  chandelier,
  clapper,
  dachshund,
  fiddle,
  ladle,
  pancake,
  pretzel,
  sloth,
  steeple,
  suitcase,
  weathercock,
  woodpecker,
} satisfies Record<string, Weapon>

export type WeaponName = keyof typeof weapons
