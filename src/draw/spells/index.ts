import type { SpellName } from "@/src/sim/spells"
import { afraidOfItsShadow } from "./afraidOfItsShadow"
import { downToTheWick } from "./downToTheWick"
import { flightOfStools } from "./flightOfStools"
import type { SpellLook } from "./look"
import { paperDart } from "./paperDart"
import { secondBestTeeth } from "./secondBestTeeth"
import { somebodysBathtub } from "./somebodysBathtub"
import { springCabbage } from "./springCabbage"
import { stillLife } from "./stillLife"
import { stitchInTime } from "./stitchInTime"
import { takeItBack } from "./takeItBack"
import { wrongWayUp } from "./wrongWayUp"

/** How each spell looks that can be found. */
export const spellLooks: Readonly<Record<SpellName, SpellLook>> = {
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
}
