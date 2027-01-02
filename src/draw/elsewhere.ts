import type { Run } from "@/src/sim/state"

/**
 * Tells whether this is another room than in the last step. Of a door there is an event, but
 * neither of the way down to the next part, nor of the next run.
 */
export const createElsewhere = () => {
  let rooms: Run["rooms"] | null = null
  let at = -1
  return (run: Run) => {
    const isElsewhere = run.rooms !== rooms || run.at !== at
    rooms = run.rooms
    at = run.at
    return isElsewhere
  }
}
