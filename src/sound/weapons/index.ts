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
import type { WeaponVoice } from "./weapon"
import { weathercock } from "./weathercock"
import { woodpecker } from "./woodpecker"

/** The weapons with a voice of their own, under the names that the rules give them. */
export const weaponVoices: Readonly<Record<string, WeaponVoice>> = {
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

/** Nothing for what a hero sets out with, or for one that has no voice yet. */
export const voiceOfWeapon = (
  weapon: string | null,
): WeaponVoice | undefined =>
  weapon === null ? undefined : weaponVoices[weapon]
