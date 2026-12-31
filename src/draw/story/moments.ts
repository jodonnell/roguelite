import { holdersOf } from "@/src/sim/hunter/hunter"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import type { createTeller, Told } from "./teller"

/*
 * A storyteller speaks three times in a run: as it begins, once on the way, and at its
 * end. On the way, it tells the best of all that has happened until then.
 */

/** It speaks on the way once so many halls are won, or half of them if that is fewer. */
const MIDDLE_AFTER = 3

export const createMoments = (tell: ReturnType<typeof createTeller>) => {
  let shown: Run | null = null
  let best: Told | null = null
  let halls = 0
  let middle = MIDDLE_AFTER
  let hasTold = false

  /** What is to be told now, if this is one of the three moments. */
  return (run: Run): string | null => {
    const isNew = shown !== run
    if (isNew) {
      shown = run
      best = null
      halls = 0
      hasTold = false
      const held = run.rooms.filter((room) => holdersOf(room).length > 0).length
      // The last of them is that of the boss.
      middle = Math.max(1, Math.min(MIDDLE_AFTER, Math.ceil((held - 1) / 2)))
    }
    const told = tell(run)
    if (isNew || run.ending) return told?.text ?? null
    if (hasTold) return null
    // Of two that are as good, the later one is better remembered.
    if (told && told.worth >= (best?.worth ?? 0)) best = told
    const hasFallen = run.events.some(({ type }) => type === "foeFell")
    if (!hasFallen || !isWon(run.rooms[run.at])) return null
    halls += 1
    if (halls < middle) return null
    hasTold = true
    return best?.text ?? null
  }
}
