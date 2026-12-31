import type { UpgradeName } from "@/src/sim/upgrades"
import type { Emblem } from "./emblem"
import { plain } from "./plain"
import { atticKey } from "./atticKey"
import { backPocket } from "./backPocket"
import { brambleGarters } from "./brambleGarters"
import { carelessMatch } from "./carelessMatch"
import { cloudBoots } from "./cloudBoots"
import { deepPurse } from "./deepPurse"
import { dogEar } from "./dogEar"
import { duet } from "./duet"
import { fireflyJar } from "./fireflyJar"
import { goodChina } from "./goodChina"
import { heavyHeels } from "./heavyHeels"
import { honeyThimble } from "./honeyThimble"
import { hopscotch } from "./hopscotch"
import { longLook } from "./longLook"
import { nimbleWrists } from "./nimbleWrists"
import { politeHelm } from "./politeHelm"
import { porridge } from "./porridge"
import { secondHelpings } from "./secondHelpings"
import { sourdoughSpine } from "./sourdoughSpine"
import { spareEgg } from "./spareEgg"
import { swallowRibbon } from "./swallowRibbon"
import { thirdCharm } from "./thirdCharm"
import { whetstone } from "./whetstone"

const emblems: Partial<Record<UpgradeName, Emblem>> = {
  atticKey,
  backPocket,
  brambleGarters,
  carelessMatch,
  cloudBoots,
  deepPurse,
  dogEar,
  duet,
  fireflyJar,
  goodChina,
  heavyHeels,
  honeyThimble,
  hopscotch,
  longLook,
  nimbleWrists,
  politeHelm,
  porridge,
  secondHelpings,
  sourdoughSpine,
  spareEgg,
  swallowRibbon,
  thirdCharm,
  whetstone,
}

/** One that has no picture yet gets a plain one. */
export const emblemOf = (name: UpgradeName): Emblem => emblems[name] ?? plain
