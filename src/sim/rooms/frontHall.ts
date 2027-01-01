import type { RoomTemplate } from "./template"

/**
 * Where every ringer of every family comes in: by the great front door, which is behind it.
 * Nobody is there, and there is one way on. What the family has been through is seen on
 * its walls: see `src/draw/entrance/`.
 */
export const frontHall: RoomTemplate = {
  kind: "start",
  name: "The Front Hall",
  tale: "Wipe your feet. Everybody did, and look where it got them.",
  picture: String.raw`
################################
####//....................\\####
##//........................\\##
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
#..............................R
#..............................R
#......@.......................R
################################
################################
`,
}
