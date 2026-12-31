import type { FoeName } from "@/src/sim/foes"
import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import { dingle } from "./dingle"
import { eiderdowager } from "./eiderdowager"
import { huffkin } from "./huffkin"
import { leaflet } from "./leaflet"
import { moonbob } from "./moonbob"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { plainVoice } from "./plain"
import { puddlewick } from "./puddlewick"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"
import type { FoeVoice } from "./voice"

/** The foes with a voice of their own. The others have a plain one. */
export const ownVoices: Partial<Record<FoeName, Partial<FoeVoice>>> = {
  biter,
  buttress,
  candleback,
  dingle,
  eiderdowager,
  huffkin,
  leaflet,
  moonbob,
  omnibus,
  overdue,
  puddlewick,
  sloshpot,
  tollcrab,
  treble,
}

export const voiceOf = (foe: FoeName): FoeVoice => ({
  ...plainVoice(foe),
  ...ownVoices[foe],
})
