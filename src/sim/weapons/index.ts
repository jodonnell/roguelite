import { chandelier } from "./chandelier"
import { clapper } from "./clapper"
import { dachshund } from "./dachshund"
import { fiddle } from "./fiddle"
import { gong } from "./gong"
import { ladle } from "./ladle"
import { net } from "./net"
import { pancake } from "./pancake"
import { pretzel } from "./pretzel"
import { rollingPin } from "./rollingPin"
import { sloth } from "./sloth"
import { smoker } from "./smoker"
import { steeple } from "./steeple"
import { suitcase } from "./suitcase"
import { tuningFork } from "./tuningFork"
import type { Weapon } from "./weapon"
import { weathercock } from "./weathercock"
import { windupKey } from "./windupKey"
import { woodpecker } from "./woodpecker"

/** Every weapon that can be found. */
export const weapons = {
  chandelier,
  clapper,
  dachshund,
  fiddle,
  gong,
  ladle,
  net,
  pancake,
  pretzel,
  rollingPin,
  sloth,
  smoker,
  steeple,
  suitcase,
  tuningFork,
  weathercock,
  windupKey,
  woodpecker,
} satisfies Record<string, Weapon>

export type WeaponName = keyof typeof weapons
