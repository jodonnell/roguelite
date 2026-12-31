import type { Shot } from "@/src/sim/shots"

/** Has a shot burst in this step, as one does that has burned down. */
export const burstSoon = (shot: Shot) => {
  shot.lasts = Math.max(0.5, shot.age)
}
