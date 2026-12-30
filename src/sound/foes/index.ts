import type { FoeName } from "@/src/sim/foes"
import { biter } from "./biter"
import { candleback } from "./candleback"
import { plainVoice } from "./plain"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"
import type { FoeVoice } from "./voice"

/** The foes with a voice of their own. The others have a plain one. */
export const ownVoices: Partial<Record<FoeName, Partial<FoeVoice>>> = {
  biter,
  candleback,
  sloshpot,
  tollcrab,
}

export const voiceOf = (foe: FoeName): FoeVoice => ({
  ...plainVoice(foe),
  ...ownVoices[foe],
})
