import { roomsSeen } from "@/src/sim/entrance"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { type Deed, gold, hasFallen, health } from "./deed"

const HASTY = 30 * STEPS_PER_SECOND
const STILL = 60 * STEPS_PER_SECOND
const NEARLY = 0.04
const TO_AND_FRO = 6
const FLUNG = 8

/** Nobody sets out to do these, and nobody is told how. */
export const follies = {
  shortReign: {
    name: "A Short Reign",
    how: "Fall in the first room, in the first half minute.",
    reward: { type: "first", name: "Oops" },
    inRun: (run) => hasFallen(run) && roomsSeen(run) <= 1 && run.step < HASTY,
  },
  stillLife: {
    name: "Still Life with Heir",
    how: "Stand still for a whole minute.",
    reward: { type: "first", name: "Dawdle" },
    inRun: (_, { stillSteps }) => stillSteps >= STILL,
  },
  soClose: {
    name: "Nearly",
    how: "Fall when the last lord had almost fallen.",
    reward: health(4),
    inRun: (run, { lordLeft }) => hasFallen(run) && lordLeft < NEARLY,
  },
  seePoint: {
    name: "I See the Point",
    how: "Fall on spikes.",
    reward: { type: "last", name: "Thimble" },
    inRun: (run, { isOnSpikes }) => hasFallen(run) && isOnSpikes,
  },
  whatWasIt: {
    name: "What Did I Come In For?",
    how: `Go to and fro through a door, ${TO_AND_FRO} times in a row.`,
    reward: gold(40),
    inRun: (_, { toAndFro }) => toAndFro >= TO_AND_FRO,
  },
  nobodyDidIt: {
    name: "Nobody Did It",
    how: "Look under the bed, and shake hands with him.",
    reward: { type: "last", name: "Somebody" },
    inRun: (_, { lords }) => lords.some(({ kind }) => kind === "nobody"),
  },
  lightLunch: {
    name: "A Light Lunch",
    how: `Be thrown up by the great scales ${FLUNG} times.`,
    reward: { type: "last", name: "Shuttlecock" },
    inRun: (_, { flung }) => flung >= FLUNG,
  },
} satisfies Record<string, Deed>
