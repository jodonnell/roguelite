import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import { cousin } from "./cousin"
import type { FoeKind } from "./foe"
import { dingle } from "./dingle"
import { eiderdowager } from "./eiderdowager"
import { glimmer } from "./glimmer"
import { huffkin } from "./huffkin"
import { leaflet } from "./leaflet"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"

/** Every kind of foe. */
export const foes = {
  biter,
  buttress,
  candleback,
  cousin,
  dingle,
  eiderdowager,
  glimmer,
  huffkin,
  leaflet,
  moonbob,
  omnibus,
  overdue,
  puddlewick,
  sloshpot,
  tollcrab,
  treble,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
