import { statsOf } from "@/src/sim/heirs"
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

/** A run of an heir with this quirk, and with another if it is given. */
export const runWith = (
  quirk: QuirkName,
  picture = HALL,
  second?: QuirkName,
): Run => {
  const heir = { name: "Wren", hero: "bellguard", quirk, second } as const
  return runIn(picture, { heir, stats: statsOf(heir, {}) })
}
