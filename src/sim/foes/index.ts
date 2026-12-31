import { battledore } from "./battledore"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import type { FoeKind } from "./foe"
import { dandelord } from "./dandelord"
import { dingle } from "./dingle"
import { eavesdropper } from "./eavesdropper"
import { eiderdowager } from "./eiderdowager"
import { huffkin } from "./huffkin"
import { leaflet } from "./leaflet"
import { lonesole } from "./lonesole"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"
import { tapewyrm } from "./tapewyrm"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"

/** Every kind of foe. */
export const foes = {
  battledore,
  biter,
  buttress,
  candleback,
  dandelord,
  dingle,
  eavesdropper,
  eiderdowager,
  huffkin,
  leaflet,
  lonesole,
  moonbob,
  omnibus,
  overdue,
  puddlewick,
  sloshpot,
  tapewyrm,
  tollcrab,
  treble,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
