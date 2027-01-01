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
import type { WeaponVoice } from "./weapon"
import { weathercock } from "./weathercock"
import { windupKey } from "./windupKey"
import { woodpecker } from "./woodpecker"

/** The weapons with a voice of their own, under the names that the rules give them. */
export const weaponVoices: Readonly<Record<string, WeaponVoice>> = {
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
}

/** Nothing for what a hero sets out with, or for one that has no voice yet. */
export const voiceOfWeapon = (
  weapon: string | null,
): WeaponVoice | undefined =>
  weapon === null ? undefined : weaponVoices[weapon]
