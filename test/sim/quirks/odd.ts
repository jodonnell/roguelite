import { statsOf } from "@/test/sim/grown"
import type { Foe } from "@/src/sim/foes/foe"
import type { QuirkName } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import { runIn } from "../play"

/** A wide room with a foe far off, and nothing else. */
export const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.........@.................c..#
################################
################################
`

/** A run of a ringer with this quirk, and with another if it is given. */
export const runWith = (
  quirk: QuirkName,
  picture = HALL,
  second?: QuirkName,
): Run => {
  const ringer = { name: "Wren", hero: "bellguard", quirk, second } as const
  return runIn(picture, { ringer, stats: statsOf(ringer, {}) })
}

/** One of the foes, which stands there and does nothing. */
export const calmFoe = (run: Run, number = 0): Foe => {
  const foe = run.rooms[run.at].foes[number]
  foe.mood = "rest"
  foe.moodSteps = -100_000
  return foe
}

/** All gold that lies around in the room. */
export const goldAround = (run: Run): number =>
  run.rooms[run.at].loot
    .filter(({ look }) => look === "coin")
    .reduce((sum, { value }) => sum + value, 0)
