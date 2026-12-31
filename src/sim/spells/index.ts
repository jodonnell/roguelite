import { downToTheWick } from "./downToTheWick"
import { encore } from "./encore"
import { longCarpet } from "./longCarpet"
import { paperDart } from "./paperDart"
import { sameDoorTwice } from "./sameDoorTwice"
import { somebodyElsesHat } from "./somebodyElsesHat"
import { somebodysBathtub } from "./somebodysBathtub"
import type { Spell } from "./spell"
import { springCabbage } from "./springCabbage"
import { stillLife } from "./stillLife"
import { stitchInTime } from "./stitchInTime"
import { suddenTree } from "./suddenTree"
import { takeItBack } from "./takeItBack"
import { theOtherOne } from "./theOtherOne"
import { wrongWayUp } from "./wrongWayUp"

/** Every spell that can be found. */
export const spells = {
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
} satisfies Record<string, Spell>

export type SpellName = keyof typeof spells
