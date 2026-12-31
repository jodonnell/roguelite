import type { SpellName } from "@/src/sim/spells"
import { candleEnd } from "./candleEnd"
import { encore } from "./encore"
import type { SpellLook } from "./look"
import { paperDart } from "./paperDart"
import { somebodysBathtub } from "./somebodysBathtub"
import { springCabbage } from "./springCabbage"
import { stillLife } from "./stillLife"
import { takeItBack } from "./takeItBack"

/** How each spell looks that can be found. */
export const spellLooks: Readonly<Record<SpellName, SpellLook>> = {
  candleEnd,
  encore,
  paperDart,
  somebodysBathtub,
  springCabbage,
  stillLife,
  takeItBack,
}
