import type { FoeName } from "@/src/sim/foes"
import { plainVoice } from "./plain"
import type { FoeVoice } from "./voice"

/** The foes with a voice of their own. The others have a plain one. */
const voices: Partial<Record<FoeName, Partial<FoeVoice>>> = {}

export const voiceOf = (foe: FoeName): FoeVoice => ({
  ...plainVoice(foe),
  ...voices[foe],
})
