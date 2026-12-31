import type { UpgradeName } from "@/src/sim/upgrades"
import { cloudBoots } from "./cloudBoots"
import { deepPurse } from "./deepPurse"
import type { Emblem } from "./emblem"
import { heavyHeels } from "./heavyHeels"
import { honeyThimble } from "./honeyThimble"
import { nimbleWrists } from "./nimbleWrists"
import { plain } from "./plain"
import { porridge } from "./porridge"
import { swallowRibbon } from "./swallowRibbon"
import { whetstone } from "./whetstone"

const emblems: Partial<Record<UpgradeName, Emblem>> = {
  cloudBoots,
  deepPurse,
  heavyHeels,
  honeyThimble,
  nimbleWrists,
  porridge,
  swallowRibbon,
  whetstone,
}

/** One that has no picture yet gets a plain one. */
export const emblemOf = (name: UpgradeName): Emblem => emblems[name] ?? plain
