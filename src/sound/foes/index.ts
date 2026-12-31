import type { FoeName } from "@/src/sim/foes"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import { dandelord } from "./dandelord"
import { dingle } from "./dingle"
import { leaflet } from "./leaflet"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { plainVoice } from "./plain"
import { puddlewick } from "./puddlewick"
import { slipsmith } from "./slipsmith"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"
import type { FoeVoice } from "./voice"

/** The foes with a voice of their own. The others have a plain one. */
export const ownVoices: Partial<Record<FoeName, Partial<FoeVoice>>> = {
  biter,
  buttress,
  candleback,
  dandelord,
  dingle,
  leaflet,
  moonbob,
  omnibus,
  overdue,
  puddlewick,
  slipsmith,
  sloshpot,
  tollcrab,
}

export const voiceOf = (foe: FoeName): FoeVoice => ({
  ...plainVoice(foe),
  ...ownVoices[foe],
})
