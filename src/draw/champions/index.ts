import type { FoeName } from "@/src/sim/foes"
import type { FoeGlass } from "../foes/figure"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import { crumbailiff } from "./crumbailiff"
import { dandelord } from "./dandelord"
import { dingle } from "./dingle"
import { leaflet } from "./leaflet"
import { lonesole } from "./lonesole"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { puddlewick } from "./puddlewick"
import { slipsmith } from "./slipsmith"
import { sloshpot } from "./sloshpot"
import { tapewyrm } from "./tapewyrm"

export const championGlasses: Readonly<Partial<Record<FoeName, FoeGlass>>> = {
  biter,
  buttress,
  candleback,
  crumbailiff,
  dandelord,
  dingle,
  leaflet,
  lonesole,
  moonbob,
  omnibus,
  overdue,
  puddlewick,
  slipsmith,
  sloshpot,
  tapewyrm,
}
