import { battledore } from "./battledore"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import { cousin } from "./cousin"
import { crumbailiff } from "./crumbailiff"
import type { FoeKind } from "./foe"
import { dandelord } from "./dandelord"
import { dingle } from "./dingle"
import { eavesdropper } from "./eavesdropper"
import { eiderdowager } from "./eiderdowager"
import { glimmer } from "./glimmer"
import { fortywink } from "./fortywink"
import { gavelkind } from "./gavelkind"
import { huffkin } from "./huffkin"
import { hundredwight } from "./hundredwight"
import { leaflet } from "./leaflet"
import { lonesole } from "./lonesole"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { pewter } from "./pewter"
import { puddlewick } from "./puddlewick"
import { rodomontade } from "./rodomontade"
import { slipsmith } from "./slipsmith"
import { sloshpot } from "./sloshpot"
import { sockdolager } from "./sockdolager"
import { stenotaph } from "./stenotaph"
import { tapewyrm } from "./tapewyrm"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"

/** Every kind of foe. */
export const foes = {
  battledore,
  biter,
  buttress,
  candleback,
  cousin,
  dandelord,
  crumbailiff,
  dingle,
  eavesdropper,
  eiderdowager,
  glimmer,
  fortywink,
  gavelkind,
  huffkin,
  hundredwight,
  leaflet,
  lonesole,
  moonbob,
  omnibus,
  overdue,
  pewter,
  puddlewick,
  rodomontade,
  slipsmith,
  sloshpot,
  sockdolager,
  stenotaph,
  tapewyrm,
  tollcrab,
  treble,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
