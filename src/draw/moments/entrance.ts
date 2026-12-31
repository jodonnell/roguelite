import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"

/** The pair is ready so many steps after it began to stir: he is full of air by then. */
const PAIR_STIRS = 82

/** Whether this boss makes an entrance from where it is, and doesn't fight yet. */
export const isEntering = ({ attack }: Foe): boolean =>
  attack === "wake" || attack === "entrance"

/** Whether it is there now: one comes down on the floor, and others get up from it. */
export const hasEntered = (boss: Foe, { events }: Run): boolean => {
  if (boss.attack === "wake") return events.some(({ type }) => type === "honk")
  if (boss.attack === "entrance") return boss.moodSteps >= PAIR_STIRS
  return boss.isGrounded
}
