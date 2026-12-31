import { isWon } from "@/src/sim/room"
import { type Deed, gold, hasWon, health } from "./deed"

/** How one goes through a castle. */
export const journeys = {
  asICame: {
    name: "As I Came",
    how: "Win with what you set out with: no weapon and no treasure found.",
    reward: health(4),
    inRun: (run) =>
      hasWon(run) && run.weapon === null && run.finds.has.length === 0,
  },
  everyPane: {
    name: "Every Last Pane",
    how: "Win back all rooms in one part of the castle, its lord’s hall too.",
    reward: gold(150),
    inRun: (run) => run.rooms.every(isWon),
  },
} satisfies Record<string, Deed>
