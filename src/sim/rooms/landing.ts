import type { RoomTemplate } from "./template"

/**
 * Where one comes up from the part below. A giant took off his boots here too, heel to
 * heel, and one climbs them by toe, strap and rim. All others stand on two shelves. One
 * of a small pair lies there alone, and its mat is on the floor.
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
#........------------..........#
#..............................#
#..1...........................#
#.-------.............-------..#
#..............................#
#..............................#
#.........----...----..........#
#..............................#
#..............................#
L....-----...........-----.....R
L..............................R
L..o...........@....2......o.o.R
######----######################
######BBBB######################
`,
  furniture: { 1: "boot", 2: "bootMat" },
}
