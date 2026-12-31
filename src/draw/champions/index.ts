import type { FoeName } from "@/src/sim/foes"
import type { FoeGlass } from "../foes/figure"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import { dingle } from "./dingle"
import { leaflet } from "./leaflet"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"

export const championGlasses: Readonly<Partial<Record<FoeName, FoeGlass>>> = {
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
}
