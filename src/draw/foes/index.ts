import type { FoeName } from "@/src/sim/foes"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import type { FoeLook } from "./look"
import { leaflet } from "./leaflet"
import { omnibus } from "./omnibus"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"

export const foeLooks: Readonly<Record<FoeName, FoeLook>> = {
  biter,
  buttress,
  candleback,
  leaflet,
  omnibus,
  puddlewick,
  sloshpot,
  tollcrab,
}
