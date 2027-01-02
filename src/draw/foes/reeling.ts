import type { Foe } from "@/src/sim/foes/foe"

/** What a foe does that a blow has just stopped: "idle hurt" is its pose and its look. */
export const HURT = "hurt"

/** A blow has gone through it, and for a moment it can do nothing but feel that. */
export const isReeling = ({ mood, stunSteps, isAsleep }: Foe): boolean =>
  mood === "idle" && stunSteps > 0 && !isAsleep
