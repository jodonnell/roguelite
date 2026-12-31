import type { RoomTemplate } from "./template"

/**
 * Where one comes up from the part below: a stair with a lamp at each turn, and the
 * boots of all who ever thought better of it.
 */
export const landing: RoomTemplate = {
  kind: "start",
  name: "The Landing",
  tale: "Most turned back here. They left their boots, to be quieter about it.",
  picture: String.raw`
##############TTTT##############
#..............................#
#..............................#
#..............................#
#..........----------..........#
#..............................#
#..............................#
#...-------..........-------...#
#..............................#
#..............................#
#..........----..----..........#
#..............................#
#..............................#
L...-----..............-----...R
L..............................R
L..o..o........@........o...o..R
######----######################
######BBBB######################
`,
}
