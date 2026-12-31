import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import { crumbailiff } from "./crumbailiff"
import type { FoeKind } from "./foe"
import { dingle } from "./dingle"
import { eiderdowager } from "./eiderdowager"
import { fortywink } from "./fortywink"
import { gavelkind } from "./gavelkind"
import { huffkin } from "./huffkin"
import { leaflet } from "./leaflet"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { pewter } from "./pewter"
import { puddlewick } from "./puddlewick"
import { slipsmith } from "./slipsmith"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"

/** Every kind of foe. */
export const foes = {
  biter,
  buttress,
  candleback,
  crumbailiff,
  dingle,
  eiderdowager,
  fortywink,
  gavelkind,
  huffkin,
  leaflet,
  moonbob,
  omnibus,
  overdue,
  pewter,
  puddlewick,
  slipsmith,
  sloshpot,
  tollcrab,
  treble,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
