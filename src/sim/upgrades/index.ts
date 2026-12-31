import { cloudBoots } from "./cloudBoots"
import { deepPurse } from "./deepPurse"
import { heavyHeels } from "./heavyHeels"
import { honeyThimble } from "./honeyThimble"
import { nimbleWrists } from "./nimbleWrists"
import { porridge } from "./porridge"
import { sourdoughSpine } from "./sourdoughSpine"
import { spareEgg } from "./spareEgg"
import { swallowRibbon } from "./swallowRibbon"
import type { Upgrade } from "./upgrade"
import { whetstone } from "./whetstone"

/** Every upgrade there is to buy. */
export const upgrades = {
  cloudBoots,
  deepPurse,
  heavyHeels,
  honeyThimble,
  nimbleWrists,
  porridge,
  sourdoughSpine,
  spareEgg,
  swallowRibbon,
  whetstone,
} satisfies Record<string, Upgrade>

export type UpgradeName = keyof typeof upgrades

/** How far each upgrade has come. One that is missing isn't bought yet. */
export type Levels = Partial<Record<UpgradeName, number>>
