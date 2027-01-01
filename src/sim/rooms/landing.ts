import type { RoomTemplate } from "./template"

/**
 * Where one comes up from the part below. A giant took off his boots here too, one to
 * each side of the window, and one climbs them by toe and rim. One of a small pair lies
 * up there alone, and its mat is on the floor.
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
#.........------------.........#
#..............................#
#...1..........................#
#.-------..............-------.#
#..............................#
#..............................#
#.........----....----.........#
#..............................#
#..............................#
L......----..........----......R
L..............................R
L..o...........@....2......o.o.R
######----######################
######BBBB######################
`,
  furniture: { 1: "boot", 2: "bootMat" },
}
