import type { FoeName } from "@/src/sim/foes"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import type { FoeGlass } from "./figure"
import { dingle } from "./dingle"
import { eiderdowager } from "./eiderdowager"
import { leaflet } from "./leaflet"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"

export const foeGlasses: Readonly<Record<FoeName, FoeGlass>> = {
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
}
