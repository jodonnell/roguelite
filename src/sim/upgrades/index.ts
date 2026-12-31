import { atticKey } from "./atticKey"
import { backPocket } from "./backPocket"
import { brambleGarters } from "./brambleGarters"
import { butterKnife } from "./butterKnife"
import { butterflyNet } from "./butterflyNet"
import { carelessMatch } from "./carelessMatch"
import { cloudBoots } from "./cloudBoots"
import { deepPurse } from "./deepPurse"
import { dogEar } from "./dogEar"
import { duet } from "./duet"
import { fallingPiano } from "./fallingPiano"
import { fireflyJar } from "./fireflyJar"
import { goodChina } from "./goodChina"
import { gossip } from "./gossip"
import { heavyHeels } from "./heavyHeels"
import { heldBreath } from "./heldBreath"
import { honeyThimble } from "./honeyThimble"
import { hopscotch } from "./hopscotch"
import { longLook } from "./longLook"
import { nimbleWrists } from "./nimbleWrists"
import { politeHelm } from "./politeHelm"
import { porridge } from "./porridge"
import { secondHelpings } from "./secondHelpings"
import { slipstream } from "./slipstream"
import { sourdoughSpine } from "./sourdoughSpine"
import { spareEgg } from "./spareEgg"
import { swallowRibbon } from "./swallowRibbon"
import { thirdCharm } from "./thirdCharm"
import { whetstone } from "./whetstone"
import type { Upgrade } from "./upgrade"

/** Every upgrade there is to buy. */
export const upgrades = {
  atticKey,
  backPocket,
  brambleGarters,
  butterKnife,
  butterflyNet,
  carelessMatch,
  cloudBoots,
  deepPurse,
  dogEar,
  duet,
  fallingPiano,
  fireflyJar,
  goodChina,
  gossip,
  heavyHeels,
  heldBreath,
  honeyThimble,
  hopscotch,
  longLook,
  nimbleWrists,
  politeHelm,
  porridge,
  secondHelpings,
  slipstream,
  sourdoughSpine,
  spareEgg,
  swallowRibbon,
  thirdCharm,
  whetstone,
} satisfies Record<string, Upgrade>

export type UpgradeName = keyof typeof upgrades

/** How far each upgrade has come. One that is missing isn't bought yet. */
export type Levels = Partial<Record<UpgradeName, number>>
