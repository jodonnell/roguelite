import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isWon } from "@/src/sim/room"
import { type Deed, gold, hasWon, haste, health, thrift } from "./deed"

const QUICK = 6 * 60 * STEPS_PER_SECOND
const RICH = 600
const FINDS = 5

/** How one goes through a castle. */
export const journeys = {
  inAndOut: {
    name: "In and Out",
    how: "Win in less than 6 minutes.",
    reward: haste(1),
    inRun: (run) => hasWon(run) && run.step < QUICK,
  },
  asICame: {
    name: "As I Came",
    how: "Win with what you set out with: no weapon and no treasure found.",
    reward: health(4),
    inRun: (run) =>
      hasWon(run) && run.weapon === null && run.finds.has.length === 0,
  },
  everyPane: {
    name: "Every Last Pane",
    how: "Win back all rooms of a castle, and its lord last.",
    reward: gold(150),
    inRun: (run) => hasWon(run) && run.rooms.every(isWon),
  },
  heavyPockets: {
    name: "Heavy Pockets",
    how: `Carry ${RICH} gold at once.`,
    reward: thrift(3),
    inRun: ({ gold: carried }) => carried >= RICH,
  },
  oddsAndEnds: {
    name: "Odds and Ends",
    how: `Have ${FINDS} odd treasures at once.`,
    reward: { type: "first", name: "Clutter" },
    inRun: ({ finds }) => finds.has.length >= FINDS,
  },
} satisfies Record<string, Deed>
