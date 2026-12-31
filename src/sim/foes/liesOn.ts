import type { Foe } from "./foe"

/*
 * A blow sets any light foe to "idle" for a moment. One that is worn out goes on
 * resting after that, for as long as was left, so that it can be hit more than once.
 */

const LIES = "lies"
/** The blow has taken about so much of its rest. */
const BLOW_STEPS = 16

/** For `onHit`: it is to lie there for the rest of its time. */
export const stayDown = (foe: Foe) => {
  if (foe.mood !== "rest") return
  foe.behindSteps = foe.moodSteps + BLOW_STEPS
  foe.solo = LIES
}

export const isDown = ({ mood, solo }: Foe) => mood === "rest" || solo === LIES
/** How long it has rested so far. */
export const restedFor = ({ mood, moodSteps, behindSteps }: Foe) =>
  mood === "rest" ? moodSteps : behindSteps

/** For `act`, before all else: goes on where the blow came. */
export const lieOn = (foe: Foe) => {
  if (foe.solo !== LIES) return
  foe.solo = ""
  if (foe.mood !== "idle") return
  foe.mood = "rest"
  foe.moodSteps = foe.behindSteps
}
