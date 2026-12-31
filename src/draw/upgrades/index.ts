import { plain } from "./plain"
import { atticKey } from "./atticKey"
import { backPocket } from "./backPocket"
import { bakersDozen } from "./bakersDozen"
import { barnacles } from "./barnacles"
import { boilingOver } from "./boilingOver"
import { brambleGarters } from "./brambleGarters"
import { butterKnife } from "./butterKnife"
import { butterflyNet } from "./butterflyNet"
import { carelessMatch } from "./carelessMatch"
import { cloudBoots } from "./cloudBoots"
import { deepPurse } from "./deepPurse"
import { dogEar } from "./dogEar"
import { doorKnocker } from "./doorKnocker"
import { dripDrip } from "./dripDrip"
import { duet } from "./duet"
import { evensong } from "./evensong"
import { fallingPiano } from "./fallingPiano"
import { fireflyJar } from "./fireflyJar"
import { goodChina } from "./goodChina"
import { gossip } from "./gossip"
import { heavyHeels } from "./heavyHeels"
import { heldBreath } from "./heldBreath"
import { helpingHand } from "./helpingHand"
import { honeyThimble } from "./honeyThimble"
import { hopscotch } from "./hopscotch"
import { inkFingers } from "./inkFingers"
import { interruption } from "./interruption"
import { juggler } from "./juggler"
import { longLook } from "./longLook"
import { looseShoe } from "./looseShoe"
import { looseStitch } from "./looseStitch"
import { lostProperty } from "./lostProperty"
import { nestEgg } from "./nestEgg"
import { nimbleWrists } from "./nimbleWrists"
import { oldGrudges } from "./oldGrudges"
import { oneMoreButton } from "./oneMoreButton"
import { oneMoreSpoonful } from "./oneMoreSpoonful"
import { oneMoreStroke } from "./oneMoreStroke"
import { overripe } from "./overripe"
import { politeHelm } from "./politeHelm"
import { porridge } from "./porridge"
import { readAloud } from "./readAloud"
import { rudeFlowers } from "./rudeFlowers"
import { secondHelpings } from "./secondHelpings"
import { secondWave } from "./secondWave"
import { sixthBee } from "./sixthBee"
import { slipstream } from "./slipstream"
import { sourdoughSpine } from "./sourdoughSpine"
import { spareEgg } from "./spareEgg"
import { spiltMilk } from "./spiltMilk"
import { swallowRibbon } from "./swallowRibbon"
import { thirdCharm } from "./thirdCharm"
import { thunderHooves } from "./thunderHooves"
import { welcomeMat } from "./welcomeMat"
import { whetstone } from "./whetstone"
import { wholeFamily } from "./wholeFamily"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Glass } from "@/src/draw/glass/paintPart"

const emblems: Partial<Record<UpgradeName, Glass>> = {
  atticKey,
  backPocket,
  bakersDozen,
  barnacles,
  boilingOver,
  brambleGarters,
  butterKnife,
  butterflyNet,
  carelessMatch,
  cloudBoots,
  deepPurse,
  dogEar,
  doorKnocker,
  dripDrip,
  duet,
  evensong,
  fallingPiano,
  fireflyJar,
  goodChina,
  gossip,
  heavyHeels,
  heldBreath,
  helpingHand,
  honeyThimble,
  hopscotch,
  inkFingers,
  interruption,
  juggler,
  longLook,
  looseShoe,
  looseStitch,
  lostProperty,
  nestEgg,
  nimbleWrists,
  oldGrudges,
  oneMoreButton,
  oneMoreSpoonful,
  oneMoreStroke,
  overripe,
  politeHelm,
  porridge,
  readAloud,
  rudeFlowers,
  secondHelpings,
  secondWave,
  sixthBee,
  slipstream,
  sourdoughSpine,
  spareEgg,
  spiltMilk,
  swallowRibbon,
  thirdCharm,
  thunderHooves,
  welcomeMat,
  whetstone,
  wholeFamily,
}

/** One that has no picture yet gets a plain one. */
export const emblemOf = (name: UpgradeName): Glass => emblems[name] ?? plain
