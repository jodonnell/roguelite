import { type Box, overlaps } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import type { Foe } from "@/src/sim/foes/foe"
import { isListening } from "@/src/sim/foes/insomniarch"
import { earBox, isNoise, vigilOf } from "@/src/sim/foes/insomniarchEars"

/*
 * What a bot knows of the Insomniarch: that he goes by noise, so that he comes with his
 * ear to who is quiet, and what a blow into that is worth. All of it is seen.
 */

const EAR_WORTH = 30
/** What it costs to be loud while he is on his way, or counts. */
const NOISE_COSTS = 16

/** What a blow at this place does besides, if it goes into his ear. */
export const worthOfEar = (foe: Foe, box: Box): number => {
  if (foe.kind !== "insomniarch" || !isListening(foe)) return 0
  const ear = earBox(foe)
  return ear && vigilOf(foe).at > 0 && overlaps(box, ear) ? EAR_WORTH : 0
}

/** What is lost by being loud now. */
export const costOfNoise = (
  foes: readonly Foe[],
  events: readonly GameEvent[],
): number => {
  const him = foes.find(({ kind }) => kind === "insomniarch")
  if (!him || !events.some(isNoise)) return 0
  const isComing = him.mood === "idle" && vigilOf(him).at === 0
  const isCounting = him.attack === "sheep" && him.mood === "strike"
  return isComing || isCounting ? NOISE_COSTS : 0
}
