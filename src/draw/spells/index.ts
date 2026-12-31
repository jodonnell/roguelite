import type { SpellName } from "@/src/sim/spells"
import { downToTheWick } from "./downToTheWick"
import { encore } from "./encore"
import { longCarpet } from "./longCarpet"
import type { SpellLook } from "./look"
import { paperDart } from "./paperDart"
import { sameDoorTwice } from "./sameDoorTwice"
import { somebodyElsesHat } from "./somebodyElsesHat"
import { somebodysBathtub } from "./somebodysBathtub"
import { springCabbage } from "./springCabbage"
import { stillLife } from "./stillLife"
import { stitchInTime } from "./stitchInTime"
import { suddenTree } from "./suddenTree"
import { takeItBack } from "./takeItBack"
import { theOtherOne } from "./theOtherOne"
import { wrongWayUp } from "./wrongWayUp"

/** How each spell looks that can be found. */
export const spellLooks: Readonly<Record<SpellName, SpellLook>> = {
  downToTheWick,
  encore,
  longCarpet,
  paperDart,
  sameDoorTwice,
  somebodyElsesHat,
  somebodysBathtub,
  springCabbage,
  stillLife,
  stitchInTime,
  suddenTree,
  takeItBack,
  theOtherOne,
  wrongWayUp,
}
