import type { WeaponName } from "@/src/sim/weapons"
import { clapper } from "./clapper"
import { ladle } from "./ladle"
import { pretzel } from "./pretzel"
import { steeple } from "./steeple"
import { weathercock } from "./weathercock"
import type { WeaponVoice } from "./weapon"
import { woodpecker } from "./woodpecker"

/** The weapons with a voice of their own, under the names that the rules give them. */
const weaponVoices: Readonly<Partial<Record<WeaponName, WeaponVoice>>> = {
  clapper,
  ladle,
  pretzel,
  steeple,
  weathercock,
  woodpecker,
}

/** Nothing for what a hero sets out with, or for one that has no voice yet. */
export const voiceOfWeapon = (
  weapon: WeaponName | null,
): WeaponVoice | undefined =>
  weapon === null ? undefined : weaponVoices[weapon]
