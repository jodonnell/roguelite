import type { RoomTemplate } from "./template"

/**
 * The first Biter, alone. It flaps under the ceiling of the far corner, over the chest that
 * it sits on like a hen, and only comes near once the hero is past the jars.
 */
export const spareRoom: RoomTemplate = {
  kind: "first",
  name: "The Spare Room",
  tale: "Whatever nobody could find a use for is in here. One of the books has found its own.",
  picture: `
################################
#..............................#
#....b.........................#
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
#.....$........................R
#...#####...o..o..o............R
################################
################################
################################
`,
}
