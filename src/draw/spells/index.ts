import type { SpellName } from "@/src/sim/spells"
import { downToTheWick } from "./downToTheWick"
import { encore } from "./encore"
import type { SpellLook } from "./look"
import { paperDart } from "./paperDart"
import { somebodysBathtub } from "./somebodysBathtub"
import { springCabbage } from "./springCabbage"
import { stillLife } from "./stillLife"
import { stitchInTime } from "./stitchInTime"
import { takeItBack } from "./takeItBack"
import { wrongWayUp } from "./wrongWayUp"

/** How each spell looks that can be found. */
export const spellLooks: Readonly<Record<SpellName, SpellLook>> = {
  downToTheWick,
  encore,
  paperDart,
  somebodysBathtub,
  springCabbage,
  stillLife,
  stitchInTime,
  takeItBack,
  wrongWayUp,
}
