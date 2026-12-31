import type { RoomTemplate } from "./template"

/** The ridge of the highest roof, with the vane that nobody has oiled. */
export const vaneRoof: RoomTemplate = {
  kind: "hall",
  name: "The Wind of a Hundred Years",
  tale: "The cock has rusted fast. He would still love to be asked the way.",
  furniture: { 1: "oldVane" },
  picture: String.raw`
##############TTTT##############
#..............................#
#..............................#
#..............................#
#..........----------..........#
#..............................#
#..............................#
#...------............------...#
#......................b.......#
#....s.....................$n..#
#--------..............--------#
#..............................#
#..............................#
L..............1...............R
L..........//######\\..........R
L..o.....//##########\\...m.o..R
####----########################
####BBBB########################
`,
}
