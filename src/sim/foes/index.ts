import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import type { FoeKind } from "./foe"
import { clonk } from "./clonk"
import { dingle } from "./dingle"
import { leaflet } from "./leaflet"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"

/** Every kind of foe. */
export const foes = {
  biter,
  buttress,
  candleback,
  clonk,
  dingle,
  leaflet,
  omnibus,
  overdue,
  puddlewick,
  sloshpot,
  tollcrab,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
