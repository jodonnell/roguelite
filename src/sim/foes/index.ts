import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import type { FoeKind } from "./foe"
import { dingle } from "./dingle"
import { eiderdowager } from "./eiderdowager"
import { leaflet } from "./leaflet"
import { moonbob } from "./moonbob"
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
  dingle,
  eiderdowager,
  leaflet,
  moonbob,
  omnibus,
  overdue,
  puddlewick,
  sloshpot,
  tollcrab,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
