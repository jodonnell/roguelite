import { candleEnd } from "./candleEnd"
import { encore } from "./encore"
import { paperDart } from "./paperDart"
import { somebodysBathtub } from "./somebodysBathtub"
import type { Spell } from "./spell"
import { springCabbage } from "./springCabbage"
import { stillLife } from "./stillLife"
import { takeItBack } from "./takeItBack"

/** Every spell that can be found. */
export const spells = {
  candleEnd,
  encore,
  paperDart,
  somebodysBathtub,
  springCabbage,
  stillLife,
  takeItBack,
} satisfies Record<string, Spell>

export type SpellName = keyof typeof spells
