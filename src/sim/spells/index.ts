import { afraidOfItsShadow } from "./afraidOfItsShadow"
import { downToTheWick } from "./downToTheWick"
import { flightOfStools } from "./flightOfStools"
import { paperDart } from "./paperDart"
import { secondBestTeeth } from "./secondBestTeeth"
import { somebodysBathtub } from "./somebodysBathtub"
import type { Spell } from "./spell"
import { springCabbage } from "./springCabbage"
import { stillLife } from "./stillLife"
import { stitchInTime } from "./stitchInTime"
import { takeItBack } from "./takeItBack"
import { wrongWayUp } from "./wrongWayUp"

/** Every spell that can be found. */
export const spells = {
  afraidOfItsShadow,
  downToTheWick,
  flightOfStools,
  paperDart,
  secondBestTeeth,
  somebodysBathtub,
  springCabbage,
  stillLife,
  stitchInTime,
  takeItBack,
  wrongWayUp,
} satisfies Record<string, Spell>

export type SpellName = keyof typeof spells
