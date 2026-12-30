import type { FoeName } from "@/src/sim/foes"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import type { FoeGlass } from "./figure"
import type { FoeLook } from "./look"
import { dingle } from "./dingle"
import { leaflet } from "./leaflet"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"

export const foeLooks: Readonly<Record<FoeName, FoeGlass | FoeLook>> = {
  biter,
  buttress,
  candleback,
  dingle,
  leaflet,
  moonbob,
  omnibus,
  overdue,
  puddlewick,
  sloshpot,
  tollcrab,
}
