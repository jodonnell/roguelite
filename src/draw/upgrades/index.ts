import { plain } from "./plain"
import { backPocket } from "./backPocket"
import { brambleGarters } from "./brambleGarters"
import { carelessMatch } from "./carelessMatch"
import { cloudBoots } from "./cloudBoots"
import { deepPurse } from "./deepPurse"
import { dogEar } from "./dogEar"
import { doorKnocker } from "./doorKnocker"
import { fallingPiano } from "./fallingPiano"
import { fireflyJar } from "./fireflyJar"
import { heavyHandle } from "./heavyHandle"
import { heavyHeels } from "./heavyHeels"
import { helpingHand } from "./helpingHand"
import { honeyThimble } from "./honeyThimble"
import { ironPetticoat } from "./ironPetticoat"
import { longLook } from "./longLook"
import { luckyPenny } from "./luckyPenny"
import { mothCoat } from "./mothCoat"
import { nimbleWrists } from "./nimbleWrists"
import { oneMoreButton } from "./oneMoreButton"
import { oneMoreSpoonful } from "./oneMoreSpoonful"
import { oneMoreStroke } from "./oneMoreStroke"
import { partingWord } from "./partingWord"
import { politeHelm } from "./politeHelm"
import { porridge } from "./porridge"
import { quiltedVest } from "./quiltedVest"
import { secondBreakfast } from "./secondBreakfast"
import { secondHelpings } from "./secondHelpings"
import { secondWave } from "./secondWave"
import { secondWind } from "./secondWind"
import { sixthBee } from "./sixthBee"
import { sourdoughSpine } from "./sourdoughSpine"
import { spareEgg } from "./spareEgg"
import { swallowRibbon } from "./swallowRibbon"
import { thunderHooves } from "./thunderHooves"
import { warmPie } from "./warmPie"
import { whetstone } from "./whetstone"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Glass } from "@/src/draw/glass/paintPart"

const emblems: Partial<Record<UpgradeName, Glass>> = {
  backPocket,
  brambleGarters,
  carelessMatch,
  cloudBoots,
  deepPurse,
  dogEar,
  doorKnocker,
  fallingPiano,
  fireflyJar,
  heavyHandle,
  heavyHeels,
  helpingHand,
  honeyThimble,
  ironPetticoat,
  longLook,
  luckyPenny,
  mothCoat,
  nimbleWrists,
  oneMoreButton,
  oneMoreSpoonful,
  oneMoreStroke,
  partingWord,
  politeHelm,
  porridge,
  quiltedVest,
  secondBreakfast,
  secondHelpings,
  secondWave,
  secondWind,
  sixthBee,
  sourdoughSpine,
  spareEgg,
  swallowRibbon,
  thunderHooves,
  warmPie,
  whetstone,
}

/** One that has no picture yet gets a plain one. */
export const emblemOf = (name: UpgradeName): Glass => emblems[name] ?? plain
