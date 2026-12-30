import type { FoeName } from "@/src/sim/foes"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import type { FoeLook } from "./look"
import { clonk } from "./clonk"
import { dingle } from "./dingle"
import { leaflet } from "./leaflet"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"

export const foeLooks: Readonly<Record<FoeName, FoeLook>> = {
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
}
